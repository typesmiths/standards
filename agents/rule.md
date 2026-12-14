---
trigger: always_on
---

# Decohere Standards — How to Code

1. **Scope to one module and slice first.** Identify the target module and whether the task is **UI**, **API**, or **both**. Read and edit only what that slice needs — never scan the whole repo, re-read files already in context, or bundle unrequested side work.
2. **Load only the matching standards via the `decohere-standards` skill.** Never read all of `docs/standards/` upfront; use the skill to pull only the 2–3 files for your slice (`UI`, `API`, or `both`), always including `files-and-folders.md` when you add, split, rename or move a file.
3. **Inner loop: `code → test → code → test`, then lint/typecheck ONCE at the end.** Keep a test watcher running (`vitest --watch --changed`) or run only the touched spec while iterating. **Never** run workspace-wide linters, template checkers, or typecheckers between edits — run them **once** right before committing (and skip code checks on docs-only edits).
4. **Live browser first on UI/runtime bugs.** When the local app is running, inspect Console and Network in browser DevTools first before reading static code or `git log`.
5. **Worktrees, ports, and `git push`.** Isolate multi-file or parallel work in `.worktrees/<name>` and hand off to the manager chat to merge (if `.worktrees/manager-id` exists and agent messaging is available, send the handoff directly to that conversation ID). Leave commits on local `main` (hot-reloaded via `flux serve` + bundler HMR) for local review — never `git push` or run manual deploy scripts unless asked, and never touch the developer's configured dev ports.
