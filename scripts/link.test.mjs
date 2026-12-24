import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
	cpSync,
	existsSync,
	lstatSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	readlinkSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join, resolve } from "node:path";
import { test } from "node:test";

function consumer(t) {
	const root = realpathSync(mkdtempSync(join(tmpdir(), "standards-consumer-")));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	const pkg = join(root, "node_modules/@decohere/standards");
	const { files } = JSON.parse(readFileSync("package.json", "utf8"));
	for (const path of files) {
		cpSync(resolve(path), join(pkg, path), { recursive: true });
	}
	function link(...args) {
		return spawnSync(process.execPath, [join(pkg, "bin/standards.mjs"), "link", ...args], {
			cwd: root,
			encoding: "utf8",
		});
	}
	return { root, pkg, link };
}

test("link installs portable rules, guides and skills for both clients and is repeatable", (t) => {
	const { root, pkg, link } = consumer(t);
	mkdirSync(join(root, ".claude"));
	for (const args of [[], [], ["--check"]]) {
		const result = link(...args);
		assert.equal(result.status, 0, result.stderr);
	}
	assert.equal(realpathSync(join(root, "docs/standards")), join(pkg, "rules"));
	assert.equal(
		realpathSync(join(root, ".agents/rules/decohere-standards.md")),
		join(pkg, "agents/rule.md"),
	);
	for (const client of [".agents", ".claude"]) {
		for (const name of [
			"decohere-standards",
			"decohere-testing",
			"decohere-chat-status",
			"decohere-branch-previews",
		]) {
			const dir = join(root, client, "skills", name);
			assert.equal(isAbsolute(readlinkSync(dir)), false);
			assert.equal(realpathSync(dir), join(pkg, "skills", name));
			assert.ok(existsSync(join(dir, "SKILL.md")));
		}
		for (const task of ["control", "page", "dialog", "route"]) {
			assert.ok(
				existsSync(join(root, client, "skills/decohere-standards/references", task + ".md")),
				task,
			);
		}
	}
});

test("a read-only check detects missing links and an upgrade picks up new packaged skills", (t) => {
	const { root, pkg, link } = consumer(t);
	assert.equal(link("guide/rules", "--check").status, 1);
	assert.equal(existsSync(join(root, "guide")), false);
	assert.equal(existsSync(join(root, ".agents")), false);
	assert.equal(link("guide/rules").status, 0);
	const name = "decohere-example";
	mkdirSync(join(pkg, "skills", name));
	writeFileSync(join(pkg, "skills", name, "SKILL.md"), "Example");
	mkdirSync(join(pkg, "skills", "assets"));
	const missing = link("--check", "guide/rules");
	assert.equal(missing.status, 1);
	assert.match(missing.stderr, /decohere-example/);
	assert.equal(existsSync(join(root, ".agents/skills", name)), false);
	assert.equal(link("guide/rules").status, 0);
	assert.equal(link("--check", "guide/rules").status, 0);
	assert.equal(existsSync(join(root, ".claude")), false);
	assert.equal(existsSync(join(root, ".agents/skills/assets")), false);
	assert.equal(realpathSync(join(root, "guide/rules")), join(pkg, "rules"));
});

test("an existing project skill is preserved without installing partial links", (t) => {
	const { root, link } = consumer(t);
	const local = join(root, ".agents/skills/decohere-testing");
	mkdirSync(local, { recursive: true });
	writeFileSync(join(local, "SKILL.md"), "Local");
	const conflict = link();
	assert.equal(conflict.status, 1);
	assert.match(conflict.stderr, /decohere-testing/);
	assert.equal(lstatSync(local).isDirectory(), true);
	assert.equal(readFileSync(join(local, "SKILL.md"), "utf8"), "Local");
	assert.equal(existsSync(join(root, "docs/standards")), false);
});
