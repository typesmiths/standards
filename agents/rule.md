---
trigger: always_on
---

# Decohere Standards — How to Code

Before planning, reviewing or editing, follow `docs/standards/modules.md` under “Read the module design before work”. Open the affected module’s README, design diagram and cited decisions. A departure requires the project owner’s explicit approval.

1. **Scope to one module and slice first.** Identify the target module and whether the task is **UI**, **API**, or **both**. Read and edit only what that slice needs — never scan the whole repo, re-read files already in context, or bundle unrequested side work.
2. **Consult the standards before editing.** Use `decohere-standards` to open only the relevant rules and task guide. Include `files-and-folders.md` when adding, splitting, renaming or moving files.
3. **Use `decohere-testing` for behaviour changes.** Keep one focused watcher running while editing. Add missing cases and read each result. Run the project's lint and type checks when the behaviour works. If they uncover a defect, return to focused feedback and recheck the fix.
4. **Live browser first on UI/runtime bugs.** When the local app is running, inspect Console and Network in browser DevTools first before reading static code or `git log`.
5. **Worktrees, ports, and `git push`.** Isolate multi-file or parallel work in `.worktrees/<name>` and hand off to the manager chat to merge (if `.worktrees/manager-id` exists and agent messaging is available, send the handoff directly to that conversation ID). Leave commits on local `main` (hot-reloaded via `flux serve` + bundler HMR) for local review — never `git push` or run manual deploy scripts unless asked, and never touch the developer's configured dev ports.
