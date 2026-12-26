---
name: decohere-standards
description: >-
  Route coding, UI design and review tasks in a modular Decohere application to the minimal set of architecture, API, UI,
  testing, and agent workflow docs under docs/standards/. Activate at the start of any coding,
  refactoring or debugging task. Select the relevant rules and, when needed, the guide for a
  control, page, dialog, HTTP route, write, migration, fixture loader or release.
---

# Decohere Standards Router

## 1. Identify module and slice

Identify both before reading detailed rules or editing files.

**Every task starts with the [module design](../../rules/modules.md#read-the-module-design-before-work).** For each affected module read its README, diagram and cited decisions. Follow that rule before changing scope. If the proposed work would depart from the accepted design, wait for the project owner’s explicit approval.

- **Module** — the owning bounded context (`modules/<mod>/`, `core/<mod>/`, `framework/`, or `apps/`).
- **Slice** — **API** (contracts / domain / api), **UI** (`*.web` pages / components / store), or **both**.

Identify the observable outcome and one neighbouring implementation. Before an edit, consult the matching rule sections below. Reuse rules already in context. When scope grows, follow only the dependency or boundary involved. For an explicit review, cover the requested scope and report findings before changing behaviour.

For UI runtime bugs, inspect the running browser's Console and Network first. Use the project's equivalent rules directory or `node_modules/@decohere/standards/rules/` if the default link is absent.

## 2. Pick the relevant rules for this step

| Slice / Task                                                    | Rules                                                                                                                      |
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

For documentation-only changes, follow the [documentation check rule](../../rules/tests.md). Before any code or test edit, apply the [mandatory watch loop](../decohere-testing/SKILL.md#mandatory-watch-loop). Only the project owner can waive watch mode or the entire unit test suite before pushing for this task.

## 4. Open only the guide for the work in front of you

| Task                                                               | Guide                                          |
| ------------------------------------------------------------------ | ---------------------------------------------- |
| Create or extend a library component                               | [Shared UI control](references/control.md)     |
| Add a screen, navigation entry or routed detail                    | [Module page](references/page.md)              |
| Add a modal, drawer, nested editor or wizard                       | [Dialog or panel](references/dialog.md)        |
| Expose a contract operation over HTTP                              | [Controller route](references/route.md)        |
| Change saved data, publish a draft, migrate or retry a side effect | [Write and recovery](references/write.md)      |
| Load fixtures or change builds, caches or delivery                 | [Fixtures and releases](references/release.md) |

For a disposable dev environment with fresh data or a writable snapshot, use [decohere-branch-previews](../decohere-branch-previews/SKILL.md).

For a vertical slice, finish the contract and API before opening the UI guide. For a small edit, use just the relevant rules and test loop.

Review the diff against the selected rules. Check the relevant failure case, remove local workarounds superseded by shared code and report any unverified behaviour.
