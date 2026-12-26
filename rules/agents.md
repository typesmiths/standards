# Agents

How coding agents work in a repository so changes iterate in seconds and several sessions can share one machine without stepping on each other's branches, dev servers or deployments.

## Mandatory iteration loop

- **[Read the module design before work](modules.md#read-the-module-design-before-work).** Follow the approval rule there for every task, including reviews and fixes.
- **Consult the matching rules before changing code.** Identify the owning module and the behaviour to change. Use the [standards skill](../skills/decohere-standards/SKILL.md) to select only the relevant sections. Load a task guide when you reach that step. For a cross-module request follow the public contract between the affected modules.
- **Use the [test loop](tests.md) during implementation.** Follow the mandatory watcher and pre-push rules. Only the project owner can authorize a task-specific exception. Revisit the selected rules when reviewing the diff.
- **Stay in scope.** Reuse material already in context. Keep unrelated refactors and merges separate.

## Worktrees and the manager chat

- **Isolate multi-file and parallel tasks in `.worktrees/<name>`.** Unless the developer asks a session to work directly in the root `main` checkout, cut a git worktree off `main` (`git worktree add -b feat/<name> .worktrees/<name> main` or `fix/<name>`). `.worktrees/` is gitignored and Node resolves the root workspace's `node_modules` by walking up parent directories, so never run a separate package install inside a worktree. Exclude `.worktrees/**` from root test and lint configs so root runs don't scan worktrees twice.
- **Stay inside the worktree and hand off to merge.** Once a task starts in `.worktrees/<name>`, keep every edit, check and commit inside that worktree on its branch. Never edit files in the root `main` checkout, run `git merge`, `git checkout` or `git stash` there, delete the worktree, or push: the developer or a central manager chat may have uncommitted edits in `main`. Stop after committing on the branch and report the branch name, worktree path, commit hash, and whether any local server needs a restart, so the manager chat can merge it; if `.worktrees/manager-id` exists and agent messaging is available, send that handoff directly to the conversation ID in that file.
- **Don't rerun checks after a fast-forward merge.** When the manager chat merges a verified worktree branch into a clean `main` that hasn't moved, run `git merge --ff-only <branch>` and remove the worktree and branch. Do not rerun typechecks, lint or tests after `--ff-only`: the tree is byte-for-byte identical to what passed in the worktree. Only rerun checks on `main` when `main` moved and required a rebase or three-way merge.

## Local verification and deployment

- **Stop before `git push` so the developer can verify locally.** Committing or merging into local `main` is not permission to push: pushing `main` triggers CI and deploys to shared or live environments. Leave the merged commit on local `main`, note if any non-reloading local process needs a restart, and wait until the developer verifies locally and asks to push.
- **Deploy through CI, never from an agent shell.** Never run manual deploy or publish commands locally unless the developer explicitly asks for an emergency local deploy. Pushing verified commits lets CI run the full suite, build from a clean checkout, and deploy with provenance.
- **Prove the destination before loading fixtures.** A local server can use live credentials. Require an explicit disposable target, reject ambiguous configuration and check every affected dataset for conflicts before the first write. Exercise the refusal path without contacting a real service.
- **Release files that run together as a set.** Bind a cached shell to matching assets and modules. Keep its dependencies available until it can update. Test the old client after publishing a new build locally, including the case where an older asset disappears.
- **Plan partial deployments from a known successful release.** Failed, skipped or cancelled runs can leave earlier work undeployed. Include those changes or use a complete build when the baseline is uncertain. Publish dependent clients only after the services they require succeed.

## Dev servers, ports and background processes

- **The workspace's configured dev ports belong to the developer's terminal.** Never start, stop, kill, restart, or bind the project's configured API or web dev ports from an agent session: doing so steals or crashes the server the developer is watching.
- **Run long-lived local services under hot reload, never a one-shot runner.** A project's local `dev` script for a Node service uses its hot-reloading server (`flux serve`, with the entry exporting `default app` and stateful streams or hubs implementing `Symbol.dispose` or `Symbol.asyncDispose` so ports and sockets close cleanly on reboot), while the web client runs under its bundler's dev server. Code edited or merged onto `main` then takes effect immediately without manual restarts; reserve one-shot runners (`flux run`) for CLI commands and ephemeral processes. Only workspace configuration edits (`package.json`, `tsconfig.json`, `.decohere.js`) require a manual restart.
- **Never leave background daemons attached to an agent session.** Long-running servers left running after a turn hold ports and leave the session spinning. Boot HTTP servers on `port: 0` inside automated tests ([tests](tests.md)), or bind an OS-assigned ephemeral port (`trap … EXIT`) for one-shot CLI calls and tear it down before the command returns.

## Debugging and runtime verification

- **Inspect the running browser first on any UI, navigation or performance bug.** When the developer's local app is up, open it through browser DevTools before reading source files or `git log`: check Console exceptions, failed or slow Network requests, and click through the failing path live. Guessing from commits or probing HTTP endpoints from a shell script skips the reactive UI runtime, client auth and browser networking where UI bugs actually fail.
- **Static checks do not prove reactive UI wiring works.** Typecheckers, template checkers and isolated unit tests pass even when a reactive effect loops infinitely on mount or a startup call fails with `403` in the browser. After changing stores, live subscriptions, routing or client startup, exercise the subscription inside a real reactive effect in a test ([UI](ui.md#tests-and-measures)) and verify in the live browser console across navigation that zero uncaught errors or failing background requests fire.

## Project guides and secrets

- **Keep the project's own guide thin.** `AGENTS.md` (and any on-demand skills under `.agents/skills/`) lists only what is particular to that project — its domain facts, commands and deliberate deviations — and links to `docs/standards` (`pnpm exec standards link`) for shared rules so copies never drift. Load only the skill or doc the task needs.
- **Never print, log, echo or commit credentials.** Secrets, tokens, service-account keys and local credential files stay out of terminal output, chat transcripts and commit history ([code](code.md#the-environment)).
