import { createReadStream, existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

const home = process.env.CODEX_HOME || join(homedir(), ".codex");
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

class ChatStatusError extends Error {}

async function* records(file) {
	const lines = createInterface({ input: createReadStream(file), crlfDelay: Infinity });
	let incomplete = false;
	for await (const line of lines) {
		if (!line.trim()) {
			continue;
		}
		if (incomplete) {
			throw new ChatStatusError("Invalid JSON inside the local history. Status unavailable.");
		}
		try {
			yield JSON.parse(line);
		} catch {
			// A running session may still be appending its last line.
			incomplete = true;
		}
	}
}

async function findChat(query) {
	if (uuid.test(query)) {
		return { id: query };
	}
	const index = join(home, "session_index.jsonl");
	if (!existsSync(index)) {
		throw new ChatStatusError("No local Codex title index. Try the full thread ID.");
	}
	const titles = new Map();
	for await (const { id, thread_name } of records(index)) {
		if (uuid.test(id) && typeof thread_name === "string") {
			titles.set(id, thread_name.trim());
		}
	}
	const matches = [...titles].filter(([, title]) => title.toLowerCase().includes(query));
	const exact = matches.filter(([, title]) => title.toLowerCase() === query);
	if (exact.length === 1) {
		const [[id, title]] = exact;
		return { id, title };
	}
	if (!matches.length) {
		throw new ChatStatusError(
			"No matching local chat. Try a shorter title fragment or full thread ID.",
		);
	}
	const candidates = (exact.length ? exact : matches).slice(0, 10);
	throw new ChatStatusError(
		"Select a chat by full ID. Matching titles and IDs:\n" + JSON.stringify(candidates),
	);
}

function findLog(id) {
	const paths = [];
	for (const folder of ["sessions", "archived_sessions"]) {
		const root = join(home, folder);
		if (!existsSync(root)) {
			continue;
		}
		for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
			if (file.isFile() && file.name.endsWith("-" + id + ".jsonl")) {
				paths.push(join(file.parentPath, file.name));
			}
		}
	}
	if (paths.length !== 1) {
		throw new ChatStatusError(
			paths.length ? "Multiple local logs for this ID." : "No local log for this ID.",
		);
	}
	return paths[0];
}

class LatestTurn {
	turn = "unknown";
	lastActivity = null;
	updates = [];

	read({ timestamp, type, payload }) {
		this.lastActivity = timestamp ?? this.lastActivity;
		if (
			type === "response_item" &&
			payload.type === "message" &&
			payload.role === "assistant"
		) {
			this.#message(timestamp, payload);
		}
		if (type !== "event_msg") {
			return;
		}
		switch (payload.type) {
			case "task_started":
				this.updates = [];
				this.turn = payload.type;
				break;
			case "turn_aborted":
			case "task_complete":
				this.turn = payload.type;
				this.#add(timestamp, "final_answer", payload.last_agent_message);
				break;
			case "agent_message":
				this.#add(timestamp, payload.phase, payload.message);
				break;
			case "item_completed":
				if (payload.item?.type === "AgentMessage") {
					this.#message(timestamp, payload.item);
				}
		}
	}

	#message(timestamp, message) {
		if (message.channel != null && !["commentary", "final"].includes(message.channel)) {
			return;
		}
		const text = message.content
			.filter((part) => part.type === "output_text" || part.type === "Text")
			.map((part) => part.text)
			.join("\n");
		this.#add(timestamp, message.phase, text);
	}

	#add(timestamp, phase, text) {
		if (phase != null && phase !== "commentary" && phase !== "final_answer") {
			return;
		}
		if (typeof text !== "string" || !text.trim()) {
			return;
		}
		const excerpt = text.length > 1600 ? text.slice(0, 1600) + "…" : text;
		// The same message can appear in both the response and the completed event.
		if (this.updates.at(-1)?.text === excerpt) {
			return;
		}
		this.updates.push({ timestamp, phase, text: excerpt });
		this.updates = this.updates.slice(-3);
	}
}

try {
	const query = process.argv[2]?.trim().toLowerCase();
	if (!query || process.argv.length !== 3) {
		throw new ChatStatusError('Usage: node status.mjs "chat title or thread ID"');
	}
	const chat = await findChat(query);
	const latest = new LatestTurn();
	for await (const record of records(findLog(chat.id))) {
		if (record.type === "session_meta" && record.payload.id !== chat.id) {
			throw new ChatStatusError("The log belongs to a different thread. Status unavailable.");
		}
		latest.read(record);
	}
	if (!latest.lastActivity) {
		throw new ChatStatusError("No timestamped local history for this chat.");
	}
	console.log(JSON.stringify({ ...chat, ...latest }, null, 2));
} catch (error) {
	console.error(
		error instanceof ChatStatusError
			? error.message
			: "Cannot read local Codex history. Check access and log format.",
	);
	process.exitCode = 1;
}
