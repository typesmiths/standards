#!/usr/bin/env node
// standards link [<dir>]: links <dir> (docs/standards) to the installed rules, and links the
// always-on agent rule (.agents/rules/decohere-standards.md) and routing skill
// (.agents/skills/decohere-standards, plus .claude/skills/decohere-standards when .claude exists)
// so every agent inherits updates automatically. Commit the symlinks once.
import { existsSync, lstatSync, mkdirSync, readlinkSync, symlinkSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";

const [command, dir = "docs/standards"] = process.argv.slice(2);
if (command !== "link") {
	console.error("Usage: standards link [<dir>]   (default: docs/standards)");
	process.exit(1);
}

const pkgRoot = resolve("node_modules/@decohere/standards");
const rules = resolve(pkgRoot, "rules");
if (!existsSync(rules)) {
	console.error("Run this from the project's root, after installing @decohere/standards.");
	process.exit(1);
}

function ensureLink(linkPath, targetPath, type) {
	const absLink = resolve(linkPath);
	const relTarget = relative(dirname(absLink), targetPath);
	const existing = lstatSync(absLink, { throwIfNoEntry: false });
	if (existing?.isSymbolicLink() && readlinkSync(absLink) === relTarget) {
		console.log(`${linkPath} already links to ${relTarget}.`);
		return;
	}
	if (existing != null) {
		console.error(
			`${linkPath} exists and isn't the link to @decohere/standards: move it, or pick another path.`,
		);
		process.exit(1);
	}
	mkdirSync(dirname(absLink), { recursive: true });
	symlinkSync(relTarget, absLink, type);
	console.log(`${linkPath} → ${relTarget}. Commit it.`);
}

ensureLink(dir, rules, "dir");

const agentRule = resolve(pkgRoot, "agents/rule.md");
if (existsSync(agentRule)) {
	ensureLink(".agents/rules/decohere-standards.md", agentRule, "file");
}

const skillDir = resolve(pkgRoot, "skills/decohere-standards");
if (existsSync(skillDir)) {
	ensureLink(".agents/skills/decohere-standards", skillDir, "dir");
	if (existsSync(resolve(".claude"))) {
		ensureLink(".claude/skills/decohere-standards", skillDir, "dir");
	}
}
