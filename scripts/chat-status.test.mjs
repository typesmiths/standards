import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

const script = resolve("skills/decohere-chat-status/scripts/status.mjs");

function history(t) {
	const home = mkdtempSync(join(tmpdir(), "chat-status-"));
	t.after(() => rmSync(home, { recursive: true, force: true }));
	function index(id, thread_name) {
		const line = JSON.stringify({ id, thread_name });
		writeFileSync(join(home, "session_index.jsonl"), line + "\n", { flag: "a" });
	}
	function log(id, records, directory = "sessions/2026/01/02") {
		const folder = join(home, directory);
		mkdirSync(folder, { recursive: true });
		const file = join(folder, "rollout-2026-01-02T12-00-00-" + id + ".jsonl");
		const lines = records.map(([type, payload], i) =>
			JSON.stringify({ type, payload, timestamp: "2026-01-02T12:00:0" + i + "Z" }),
		);
		writeFileSync(file, lines.join("\n") + '\n{"payload":');
		return file;
	}
	function check(query) {
		return spawnSync(process.execPath, [script, query], {
			cwd: home,
			env: { ...process.env, CODEX_HOME: home },
			encoding: "utf8",
		});
	}
	return { index, log, check };
}

function message(text, phase = "commentary") {
	return [
		"response_item",
		{ type: "message", role: "assistant", phase, content: [{ type: "output_text", text }] },
	];
}

test("reads only the current turn's public updates and distinguishes activity from progress", (t) => {
	const { index, log, check } = history(t);
	const id = randomUUID();
	index(id, "Earlier name");
	index(id, "Build preview");
	index(randomUUID(), "Build preview for mobile");
	const file = log(id, [
		message("private old result", "final_answer"),
		["event_msg", { type: "task_started" }],
		[
			"response_item",
			{ type: "message", role: "user", content: [{ text: "private request" }] },
		],
		message("private analysis", "analysis"),
		message("Checking links"),
		[
			"event_msg",
			{
				type: "item_completed",
				item: {
					type: "AgentMessage",
					phase: "commentary",
					content: [{ type: "Text", text: "Checking links" }],
				},
			},
		],
		["response_item", { type: "function_call_output", output: "private records" }],
	]);
	const before = readFileSync(file);
	const result = check("build PREVIEW");
	assert.equal(result.status, 0, result.stderr);
	const status = JSON.parse(result.stdout);
	assert.equal(status.id, id);
	assert.equal(status.turn, "task_started");
	assert.equal(status.lastActivity, "2026-01-02T12:00:06Z");
	assert.deepEqual(
		status.updates.map((update) => update.text),
		["Checking links"],
	);
	assert.doesNotMatch(result.stdout, /private/);
	assert.deepEqual(readFileSync(file), before);
	assert.notEqual(check("Earlier name").status, 0);
});

test("ambiguous titles and fragments show candidates without disclosing messages", (t) => {
	const { index, log, check } = history(t);
	const first = randomUUID();
	const second = randomUUID();
	for (const id of [first, second]) {
		index(id, "Build preview");
		log(id, [message("private update")]);
	}
	for (const query of ["Build preview", "preview"]) {
		const result = check(query);
		assert.notEqual(result.status, 0);
		assert.ok(result.stderr.includes(first) && result.stderr.includes(second));
		assert.doesNotMatch(result.stdout + result.stderr, /private/);
	}
	assert.equal(JSON.parse(check(second).stdout).id, second);
});

test("an archived chat can be checked by id without an index, with bounded output", (t) => {
	const { log, check } = history(t);
	const id = randomUUID();
	log(
		id,
		[
			["event_msg", { type: "agent_message", message: "Earlier" }],
			["event_msg", { type: "agent_message", message: "First" }],
			["event_msg", { type: "agent_message", message: "Second" }],
			["event_msg", { type: "task_complete", last_agent_message: "Waiting for review" }],
		],
		"archived_sessions",
	);
	const result = check(id);
	assert.equal(result.status, 0, result.stderr);
	const status = JSON.parse(result.stdout);
	assert.equal(status.turn, "task_complete");
	assert.deepEqual(
		status.updates.map((update) => update.text),
		["First", "Second", "Waiting for review"],
	);
});

test("reports interruptions and fails clearly on missing history", (t) => {
	const { index, log, check } = history(t);
	const id = randomUUID();
	index(id, "Review");
	assert.notEqual(check("Review").status, 0);
	log(id, [["event_msg", { type: "turn_aborted" }]]);
	assert.equal(JSON.parse(check("Review").stdout).turn, "turn_aborted");
	assert.notEqual(check("Unknown").status, 0);
});

test("rejects mismatched session metadata without displaying another thread's text", (t) => {
	const { log, check } = history(t);
	const id = randomUUID();
	log(id, [["session_meta", { id: randomUUID() }], message("unrelated progress")]);
	const result = check(id);
	assert.notEqual(result.status, 0);
	assert.doesNotMatch(result.stdout + result.stderr, /unrelated progress/);
});

test("does not expose internal messages or unbounded final answers", (t) => {
	const { log, check } = history(t);
	const id = randomUUID();
	const [, internal] = message("private analysis");
	const answer = "A".repeat(1600) + "unneeded details";
	log(id, [
		["session_meta", { id }],
		["response_item", { ...internal, channel: "analysis", phase: null }],
		message(answer, "final_answer"),
		["event_msg", { type: "task_complete", last_agent_message: answer }],
	]);
	const result = check(id);
	assert.equal(result.status, 0, result.stderr);
	assert.doesNotMatch(result.stdout, /private analysis|unneeded details/);
	const status = JSON.parse(result.stdout);
	assert.equal(status.updates.length, 1);
	assert.equal(status.updates[0].phase, "final_answer");
	assert.ok(status.updates[0].text.endsWith("…"));
});
