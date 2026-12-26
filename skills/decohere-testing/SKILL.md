---
name: decohere-testing
description: Drive a Decohere feature or bug fix with Vitest watch. Select the right public test, diagnose failures and run the project's final checks.
---

# Test a change

Start with the relevant part of `docs/standards/tests.md` (or `node_modules/@decohere/standards/rules/tests.md`). For a new file, check `files-and-folders.md`. Use the project's package manager, scripts and test configuration. Keep the target behaviour and one failing example in view.

## Choose the smallest test that can prove the outcome

| Change                                | Drive it through                                         | Include when relevant                                                                 |
| ------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Domain decision                       | Public aggregate or service                              | Boundary value, rejected operation leaves state unchanged                             |
| Controller or contract                | Real route and provider in an isolated app               | Authorisation, request mapping, returned state, typed failures, implementation parity |
| Multi-record write or external effect | Public command with a controllable repository or gateway | Failure midway, concurrent writer, acceptance followed by lost response and retry     |
| Store, preview or draft               | Store and its provider, or a reactive scope              | Cached replay, out-of-order response, edits during save, disposal                     |
| Page, dialog or control               | Model or store for decisions, browser for rendering      | Keyboard, touch, focus return, scrolling, loading, error and retry                    |

For a shared record, open two clients at the same revision. Save independent fields in reverse order, then change the same field in both. Read back after each commit. For a subscription, fail setup once, retry, retain twice and release the two callers separately. Check that only the last release closes the connection.

For tooling changes, use a fake destination that counts writes. Exercise missing configuration and a conflict in the last dataset. For cached applications, install a built release in a fresh browser profile, change what the server offers and load a previously unopened module. Source-mode tests cannot prove what shipped in the cache.

Use controlled promises, clocks and isolated data. Assert what a caller can see after the operation. A successful HTTP response alone cannot prove what a later read returns.

## Mandatory watch loop

Apply [the testing rules](../../rules/tests.md) before the first code or test edit. Only the project owner can explicitly waive watch mode or full pre-push verification for this task.

1. Find the closest existing spec and check the project's watch script. Reuse a running watcher if you can see its output and it covers this change. Otherwise start one in a terminal that stays open between edits.
2. Use the local Vitest binary. For a known target, run `vitest --watch path/to/feature.spec.ts`. For a change spanning files, use the project's changed-file watcher or `vitest --watch --changed`. A clean checkout can start with no affected tests. An explicit path avoids that filter. Confirm the intended spec and case actually ran.
3. For a bug, reproduce it in the watcher before fixing it. For a feature, add the first missing case or start from existing coverage. Save a small change, read the latest result, add the next case as needed and repeat. Diagnose a failure before editing. If a save produces no rerun, check the path, include patterns and filters. In a container or sandbox, verify that filesystem events reach the watcher. A stale green screen gives no feedback.
4. Stop only the watcher you started when feedback is complete (`q` in interactive Vitest). Run the project's required checks, including lint and typecheck, once for the completed change. If a check fails, fix the cause with focused feedback and repeat the affected checks. Report the specs, checks and gaps.

If the watcher is unavailable or stops reporting relevant cases, pause implementation. Repair watch mode or ask the owner before proceeding. Never select a one-off run as a fallback. Use native watch mode with other runners.

For [documentation-only PRs](../../rules/tests.md), run only relevant documentation checks. For every other PR, run the entire unit test suite on the outgoing revision before each push. A failure blocks the push. Resume watch mode before fixing code and repeat full verification before trying to push again. Passing tests does not authorize pushing.
