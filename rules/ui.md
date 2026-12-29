# UI

How a web client is built so it grows the way the backend does: cut into the same modules, with dependencies running one way, thin edges, and one owner per fact. Everything in [modules](modules.md) applies; this page says what it means for pages and components.

## Where UI code lives

- **A module's UI is its `<module>.web`** ([files and folders](files-and-folders.md#packages-and-modules)), laid out by kind: `pages/`, `components/`, `state/` (only the kinds it has). It imports contracts (its own module's and others') and `framework/ui`. It never imports a `*.domain` or a `*.api`, its own or another's. A page reaches its module the way every other caller does, through the contract ([modules](modules.md#inside-a-module)), so when the module moves behind HTTP nothing in the UI changes.
- **The app is the shell and the composition root.** `apps/web` chooses each contract's binding (an HTTP client, or a local one for development), provides each module's store, mounts the router and draws the navigation. It holds no feature's logic, state or handlers. Each module's `index.ts` exports what the shell mounts: its routes, its navigation entries and its store. Adding a feature then changes its module, not the shell.
- **`framework/ui` knows nothing about the business or the app.** It has no domain words, no app's class names, and no import from a module or an app, so it could move to its own package unchanged. Once it holds several things of one kind, it is split by kind (`primitives/`, `layout/`, `overlays/`, `data/`, `forms/`, `routing/`, `motion/`, `theme/`), each folder with an `index.ts`, as for any [folder](files-and-folders.md#folders).

## The domain decides; the UI shows

- **The UI decides nothing the business owns.** A margin, a due date, whether a task is blocked: the domain works it out and the contract's DTO carries it, and the page formats and shows it. A rule worked out in the browser as well is a second copy of it, and the API's other callers (another module, an agent, a script) then get a different answer from the page.
- **What the UI owns is the screen:** what is open, selected, sorted or filtered, drafts not yet saved, and checks on the shape of an input (filled in, a number). Business checks belong to the domain ([modules](modules.md#how-modules-meet)).
- **An optimistic update is a guess.** The page may show the expected result at once, but the server's answer replaces it, and a failure rolls it back.

## Keep a task in context

Before designing an action, decide where the user expects to finish.

- **Use a link for a destination.** A user choosing Settings from the main navigation expects a different page.
- **Use a button for a task on this screen.** Editing settings while reviewing a report should open a dialog or drawer over the report. Keep the caller mounted, the navigation selection stable and the current record, filters and scroll position intact.
- **Compose the same feature in either place.** The page and the dialog host one content component with the same state, validation, permissions and save path. The host owns navigation and dismissal. Keep related steps inside one dialog.
- **Check the return path.** On narrow and wide screens, try Save, Cancel, Escape and Back. Return focus to the initiating control. A successful save refreshes the affected information in place. A failed save keeps the draft available for correction.

## Pages, stores and components

The same split as a controller, a provider and the domain.

- **A page is thin, like a controller.** It reads its module's store, lays out components, and passes what the user asks for to the store. It doesn't fetch, map or decide.
- **Each module has one store**, the UI's provider: the one place that calls the module's contract, maps DTOs to what its pages show, and keeps loading, saving and errors. It sends writes one at a time per aggregate and rolls back the ones that fail. The shell provides it once and pages take it from context. It is never handed down as props through layers, and its writes are never handlers in the shell: then every feature edits the shell and every page in between.
- **A component does one job.** It shows what it is given and reports what the user does, through events or callbacks. A component that reads a store is a page or a panel.
- **Edits to several fields save once.** A form or panel keeps a local draft and sends one request when the user saves, not one per field. Editable dialogs and drawers pin one consistent save bar (`Unsaved changes` and `Save`), keeping destructive actions inside an overflow menu rather than naked beside `Save`.
- **One busy indicator at the shell, never one per button.** Track in-flight contract writes once at the composition root (with a short delay so fast calls don't flash, and a brief minimum hold once shown) to drive one shell-level busy overlay that blocks duplicate clicks. Pages and components never hand-roll custom loading flags or spinners for routine writes.
- **Pages retain only the live topics they show.** When the UI subscribes to live server events (such as SSE), each mounted page retains the topics it renders through its module's store over one multiplexed connection per tab, patching the store in place from domain deltas and buffering incoming deltas while writes are in flight. Every subscribed scope — including an empty one — emits an initial snapshot or empty acknowledgement so loading skeletons never stall. Because a cached snapshot can replay synchronously when a page's reactive effect subscribes, the store wraps subscription setup and event application outside reactive tracking (untracked) so the page's effect tracks only its route inputs, never the store state it reads and mutates — otherwise mutating the store re-triggers the effect in an infinite unsubscribe/resubscribe loop.

- **Take the edit baseline when the editor opens.** Keep the original values separate from the mutable draft and incoming events. Send the baseline with the intended changes as described in [reads, edits and migrations](modules.md#reads-edits-and-migrations). A conflict must leave the user's work available to compare or retry.
- **Count a live subscription once it opens.** A failed setup must leave the next caller able to retry. Share a topic until its last subscriber leaves and make each release safe to call twice.

```ts
// Do: the page asks its store; the store owns the call, the mapping and the rollback
const tasks = useTasksStore();
tasks.complete(task.id);

// Don't: the page calls the contract and patches its own copy of the data
await projects.updateTask(projectId, task.id, { completed: true });
localTasks = localTasks.map((t) => (t.id === task.id ? { ...t, completed: true } : t));
```

## One component per job

- **Check the design language across modules.** Apply the same component checks wherever features render. When one view genuinely needs an exception, name its purpose and limit it to that view. This keeps a document preview, for example, from becoming a precedent for hand-built application grids.
- **Name a component for its thing and its role** ([files and folders](files-and-folders.md#components)).
- **Split a component when it does more than one job.** A dialog with tabs is a frame plus one component per tab; a page with a table and a side panel is three components. Size is the warning sign: past a few hundred lines a component holds several jobs, and changing one risks the others. A project sets its limit in its own guide.

## Compose screens from the theme

The theme and shared component library express the whole design language, from a page or dialog down to a dropdown. A rich theme lets teams build more kinds of screens with less code on each one. Aim for markup that reads like an outline of the user's task, with little or no local CSS.

- **Compose first.** Look in the component catalogue and at a working screen. Choose the page or dialog, then its header, actions, sections, navigation, content and feedback. Supply data, labels and callbacks through public props and slots. Let those parts handle spacing, typography, surfaces, motion, focus, scrolling and responsive behaviour.
- **Adapt the screen to an existing pattern** when it serves the task. If a row is crowded, move secondary details into the standard detail view before shrinking the fields.
- **Change the shared default** when every use should improve. If inputs and dropdowns sit at different heights, correct the shared field sizing. If dialogs lose keyboard focus, fix the dialog component.
- **Extend the library** when a real need is missing. Give a different use of the same component a meaningful variant or slot. Give a new interaction its own reusable component. A section with a count and actions belongs in the shared section heading. Keep feature names, business rules and page switches out of the shared API.

A page owns its content, workflow and the placement of its parts. Use theme tokens for the few layout rules it needs. A token in a local rule that restyles a component is still an override. Avoid selectors that reach inside components, local token overrides, theme checks and copies of shared interaction logic.

**Keep exceptions narrow.** A floor plan can position tables by their coordinates while using the standard selection panel. Explain the unique constraint beside the local code. If another screen needs the same treatment, move it into the library.

**Review the result in context.** Show a shared change in the catalogue and on the affected screen. Check another consumer, supported themes, narrow and wide layouts, keyboard use and relevant states. Remove workarounds the shared change replaces. A useful review question is whether the next page can get the same result using the public API alone.

## Modules meet in the shell

- **A module never imports another module's `.web`.** When a page shows something another module owns (a document inside a task), it leaves a named slot, a prop that takes a component or a snippet, and the shell fills it with the owner's component. As with contracts, the page knows what it shows but not who draws it, and replacing a module changes only the shell.
- **A store asks another module through that module's contract**, injected by the shell, the way a domain uses a [port](modules.md#how-modules-meet).

## Tests and measures

- **Test a store [sociably](tests.md)** against a fake of its contract — including retaining a topic inside a real reactive effect root when the fake replays a cached snapshot synchronously, so effect-tracking loops are caught in milliseconds — a component's display logic in fast component tests, and the browser only for layout and navigation.
- **Count the UI's breaks** as you count the code's ([changing code](changing-code.md)): components over the project's size limit, `*.web` imports of a `*.domain` or `*.api`, one module's `.web` importing another's, and raw colours in styles. CI fails when a count rises.
