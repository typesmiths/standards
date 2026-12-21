---
name: decohere-standards
description: >-
  Route coding, UI design and review tasks in a modular Decohere application to the minimal set of architecture, API, UI,
  testing, and agent workflow docs under docs/standards/. Activate at the start of any coding,
  refactoring, or debugging task to identify the target module and slice (UI, API, or both), load
  only the 2–3 standard docs it needs (always files-and-folders.md when a file is added, split,
  renamed or moved), and execute the fast code-test inner loop.
---

# Decohere Standards Router

## 1. Identify module and slice

Before reading docs or editing files, name:

- **Module:** the single bounded context (`modules/<mod>/`, `core/<mod>/`, `framework/`, or `apps/`).
- **Slice:** **API** (contracts / domain / api), **UI** (`*.web` pages / components / store), or **both**.

Stay strictly inside that module and slice. Never scan unrelated modules or CI configs.

## 2. Read ONLY the matching standards (2–3 files max)

| Slice / Task                                                    | Read ONLY                                                                                                                  |
| :-------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------- |
| **API** (endpoint, domain logic, provider, adapter, contracts)  | `docs/standards/modules.md`, `docs/standards/code.md`                                                                      |
| **UI** (page, component, store, live subscriptions, busy state) | `docs/standards/ui.md`, `docs/standards/files-and-folders.md`                                                              |
| **Both (API + UI feature)**                                     | `docs/standards/modules.md`, `docs/standards/ui.md`, `docs/standards/files-and-folders.md` (implement contract → API → UI) |
| **Tests** (unit, sociable, contract, reactive effect)           | `docs/standards/tests.md`                                                                                                  |
| **Any slice that adds, splits, renames, or moves a file**       | also `docs/standards/files-and-folders.md`                                                                                 |
| **Refactoring existing/legacy code**                            | `docs/standards/changing-code.md`                                                                                          |
| **Need a concrete code pattern**                                | `docs/standards/samples.md`                                                                                                |
| **Worktrees, manager-chat merge, dev ports, HMR, deploy**       | `docs/standards/agents.md`                                                                                                 |
| **Quick pre-commit check**                                      | `docs/standards/dos-and-donts.md`                                                                                          |

`files-and-folders.md` holds the file roles (what `.model.ts`, `.const.ts` and `.store.ts` may hold), the ban on `utils` and helper files, and what belongs in `components/`. Splitting a component, extracting logic out of one, or creating any new file needs it, even when the task is "only UI".

For UI design, implementation and review, start with **Compose screens from the theme** in `docs/standards/ui.md`. Map the screen to existing components. For each gap, decide whether to adapt the screen, change a shared default or extend the library. Check any local styling or interaction code for a specific constraint that justifies it.

## 3. Execute the fast loop (no exceptions)

1. **Code → test → code → test:** iterate strictly against the touched spec (or a running `vitest --watch --changed` watcher) so feedback stays in milliseconds.
2. **No mid-loop linting or typechecking:** do **not** run workspace-wide typecheckers, template checkers, or linters between edits — they guard edge cases at the end, not functionality during iteration.
3. **Verify once at the end:** when the behaviour works, run the broader tests, typecheck, and lint **once** before committing (skip code checks on docs-only changes; skip rerunning checks after `--ff-only` merges).
4. **UI/runtime bugs:** inspect the running browser Console and Network first before reading code or `git log`.
