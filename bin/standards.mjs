#!/usr/bin/env node
import {
	existsSync,
	lstatSync,
	mkdirSync,
	readdirSync,
	readlinkSync,
	symlinkSync,
} from "node:fs";
import { dirname, relative, resolve } from "node:path";

const [command, ...args] = process.argv.slice(2);
const check = args.includes("--check");
const paths = args.filter((arg) => arg !== "--check");
if (command !== "link" || paths.length > 1 || paths[0]?.startsWith("-")) {
	console.error("Usage: standards link [--check] [<dir>]   (default: docs/standards)");
	process.exit(1);
}

const pkgRoot = resolve("node_modules/@decohere/standards");
const rules = resolve(pkgRoot, "rules");
if (!existsSync(rules)) {
	console.error("Run this from the project's root, after installing @decohere/standards.");
	process.exit(1);
}

// Check every destination before making changes. A project can own other skills here.
const pending = [];
const conflicts = [];
function plan(linkPath, targetPath, type) {
	if (!existsSync(targetPath)) {
		conflicts.push("Missing package file " + targetPath);
		return;
	}
	const absLink = resolve(linkPath);
	const relTarget = relative(dirname(absLink), targetPath);
	const existing = lstatSync(absLink, { throwIfNoEntry: false });
	if (existing?.isSymbolicLink() && readlinkSync(absLink) === relTarget) {
		return;
	}
	if (existing != null) {
		conflicts.push(
			linkPath +
				" exists and is not the link to @decohere/standards. Move it or choose another path.",
		);
		return;
	}
	pending.push({ linkPath, relTarget, type });
}

plan(paths[0] ?? "docs/standards", rules, "dir");
plan(".agents/rules/decohere-standards.md", resolve(pkgRoot, "agents/rule.md"), "file");

const skills = resolve(pkgRoot, "skills");
const clients = existsSync(".claude") ? [".agents", ".claude"] : [".agents"];
for (const entry of readdirSync(skills, { withFileTypes: true })) {
	const target = resolve(skills, entry.name);
	if (!entry.isDirectory() || !existsSync(resolve(target, "SKILL.md"))) {
		continue;
	}
	for (const client of clients) {
		plan(client + "/skills/" + entry.name, target, "dir");
	}
}

for (const message of conflicts) {
	console.error(message);
}
if (check) {
	for (const { linkPath, relTarget } of pending) {
		console.error("Missing link " + linkPath + " → " + relTarget);
	}
}
if (conflicts.length || (check && pending.length)) {
	process.exit(1);
}
if (!pending.length) {
	console.log("Standards links are up to date.");
}
for (const { linkPath, relTarget, type } of pending) {
	mkdirSync(dirname(linkPath), { recursive: true });
	symlinkSync(relTarget, linkPath, type);
	console.log(linkPath + " → " + relTarget + ". Commit it.");
}
