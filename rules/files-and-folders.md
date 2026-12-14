# Files and folders

If you can't tell what code does from its file names, the names are wrong. Every file has one purpose, and its name says it.

**Use the words the business uses.** Name things the way the people who use the product talk about them. Don't name a class after how it works inside (`SendingOn`, `RowSync`) or make up a term nobody else uses ("process", "plan", "cases"). Where there's a standard name, use it: a set of tests every implementation must pass is a contract test. If a name needs explaining, change it.

## File names

A file is named `<thing>.<role>.ts`: the one thing it holds, then its role. One thing per file.

Each role means one thing. The names come from domain-driven design, ports and adapters, and the classic design patterns; where those disagree, this table wins. Pick a role by what the thing is, not by what sits next to it.

| Role                | Holds                                                                                                                                                                     | Example                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `.entity.ts`        | an object with an identity and a lifecycle: its state changes, and two with equal fields are still two. In an app, a domain object, its table mapping on it as decorators | `order.entity.ts`, `memory-transaction.entity.ts` |
| `.value.ts`         | a value with no identity, immutable and compared by its fields, including a shape read from JSON, HTTP or a database                                                      | `money.value.ts`, `route-path.value.ts`           |
| `.model.ts`         | a model of something that isn't a business entity (a file, a project on disk)                                                                                             | `project.model.ts`                                |
| `.event.ts`         | one thing that happened, immutable, named in the past tense                                                                                                               | `order-filled.event.ts`                           |
| `.error.ts`         | one named error, ending in `Error`                                                                                                                                        | `optimistic-lock.error.ts`                        |
| `.service.ts`       | a class with no identity of its own that does one job for one piece of work: mechanics or answers; or a hosted service, a running process with `start()` and `stop()`     | `trading.service.ts`                              |
| `.repository.ts`    | stores and loads one aggregate. An implementation is named for how it stores: `typeorm-order.repository.ts`                                                               | `order.repository.ts`                             |
| `.store.ts`         | in `<module>.web/state/` only: a module's client state, the one place its pages reach its contract ([UI](ui.md#pages-stores-and-components))                              | `projects.store.ts`                               |
| `.policy.ts`        | one interchangeable domain rule or algorithm implementing a shared policy base or interface                                                                               | `carry-algorithm.policy.ts`                       |
| `.strategy.ts`      | one of several interchangeable ways to do the same job in a Strategy pattern                                                                                              | `retry-backoff.strategy.ts`                       |
| `.state.ts`         | one state of a State pattern                                                                                                                                              | `holding.state.ts`                                |
| `.handler.ts`       | reacts to one event or request, asking the owners in order; decides nothing itself                                                                                        | `order-filled.handler.ts`                         |
| `.host.ts`          | runs other services and owns their lifecycle: starts them in order, stops them in reverse                                                                                 | `hosted-service.host.ts`                          |
| `.factory.ts`       | makes an object of one kind in one call, or picks which implementation to make                                                                                            | `order.factory.ts`                                |
| `.builder.ts`       | makes an object over several calls, ending in `build()`                                                                                                                   | `app.builder.ts`                                  |
| `.registry.ts`      | holds things registered once by key, checks them as a set, and answers lookups                                                                                            | `algorithms.registry.ts`                          |
| `.mapping.ts`       | how one shape maps onto a store, as data, with its `map…` helper, where decorators on the class can't say it; an app's entity carries its table mapping instead           | `memory-entity.mapping.ts`                        |
| `.contract.ts`      | in `<module>.contracts` (or a shared kernel): an interface, token, request classes, DTOs and events other modules or clients rely on                                      | `orders.contract.ts`, `clock.contract.ts`         |
| `.port.ts`          | in `<module>.domain`: an interface the domain declares for something outside it (an outside system or another module), with its token, implemented by an adapter in `api` | `market-books.port.ts`, `brokerage.port.ts`       |
| `.provider.ts`      | a class implementing a contract: another package's, or its own module's aggregate interface ([modules](modules.md#inside-a-module))                                       | `orders.provider.ts`, `fastify.provider.ts`       |
| `.adapter.ts`       | wraps an outside API (a vendor's client, a CLI, or another module's contract) behind a port the domain owns                                                               | `market-books.adapter.ts`, `kucoin.adapter.ts`    |
| `.job.ts`           | a scheduled or background hosted process in `api/` that begins a scope for each piece of work                                                                             | `ledger-reader.job.ts`                            |
| `.plugin.ts`        | the function an app calls to add a package to its container                                                                                                               | `memory.plugin.ts`                                |
| `.decorator.ts`     | one decorator                                                                                                                                                             | `injectable.decorator.ts`                         |
| `.module.ts`        | wiring: registers a module's parts with the container, or a command line's commands with their actions                                                                    | `orders.module.ts`                                |
| `.controller.ts`    | HTTP handlers for one aggregate; they decide nothing                                                                                                                      | `orders.controller.ts`                            |
| `.command.ts`       | one thing a user or process asks for, as data with no behaviour: a message's fields, or a command line's name, arguments and options                                      | `close-carry.command.ts`, `run.command.ts`        |
| `.action.ts`        | carries out one command line's command                                                                                                                                    | `run.action.ts`                                   |
| `.config.ts`        | the shape of a package's or module's settings, and their defaults                                                                                                         | `database.config.ts`                              |
| `.const.ts`         | named constants of one thing                                                                                                                                              | `order-topics.const.ts`                           |
| `.spec.ts`          | a test, beside the file it tests                                                                                                                                          | `order.entity.spec.ts`                            |
| `.contract-test.ts` | test code only, in `__fixtures__`: a contract test, the tests every implementation of one interface must pass, run from each implementation's spec                        | `order.repository.contract-test.ts`               |
| `.fixtures.ts`      | test code only, in `__fixtures__`: recorded or made-up data                                                                                                               | `orders.fixtures.ts`                              |
| `.harness.ts`       | test code only, in `__fixtures__`: a world several specs build on                                                                                                         | `trading.harness.ts`                              |
| `fake-<thing>.ts`   | test code only, in `__fixtures__`, or in `testing/` when other modules' specs use it: a stand-in implementing one interface, `Fake<Thing>`                                | `fake-trading.ts`                                 |

A project may add roles of its own (for example, `.venue.ts`). It lists them in its own guide before using them.

**Never:** `utils`, `helpers`, `common`, `shared`, `misc`, `lib-*`, `.types.ts`, `.store.ts` outside a `*.web` `state/` folder, `.calc.ts`, a bare `const.ts`, or a verb (`reconcile.ts`). A type lives beside the thing it describes. On the server, a store is a repository. A calculation is a method on what it calculates about.

### Components

A UI component's file is named the way its UI framework expects, in PascalCase: `<Thing><Role>`, such as `TaskDetailDialog.svelte` or `InvoiceTableView.tsx`. The role says what kind of part it is:

| Role      | Is                                                            | Example                   |
| --------- | ------------------------------------------------------------- | ------------------------- |
| `Page`    | the screen for one route; reads its module's store            | `MyTasksPage.svelte`      |
| `Panel`   | a side or bottom panel showing one thing                      | `MenuItemPanel.svelte`    |
| `Dialog`  | a modal the user finishes or cancels                          | `ConfirmDialog.svelte`    |
| `View`    | one way of showing a collection: a table, a calendar, a board | `TasksTableView.svelte`   |
| `Section` | one part of a larger component, such as a dialog's tab        | `TaskNotesSection.svelte` |
| `Field`   | one input with its label and message                          | `MoneyField.svelte`       |

A component with no role is a framework primitive (`Button`, `Badge`, `DataGrid`). A store file takes the extension its UI framework needs for reactive code (`projects.store.svelte.ts`). Where a component sits says the rest: `pages/` or `components/` in a `<module>.web`, or a kind folder in `framework/ui` ([UI](ui.md)).

## Folders

- **Split by subdomain only when a domain has clear, sizable sub-areas** (`routing/`, `auth/`, `billing/`), then by kind inside each (`entities/`, `services/`, `errors/`) once it holds several things of that kind. A smaller domain stays flat by kind directly under `src/` — don't add a subdomain folder that repeats the module's name or leaves single-file kind folders. A subfolder inside a kind only when one object has several files.
- **Each subdomain folder (when present) has an `index.ts`** that says what it exports. The `src/` root holds little but `index.ts`.
- **Only spec files go next to the code.** Test data, fakes and shared test setups go in a `__fixtures__` folder next to the spec that uses them. If specs in several folders share one, it goes in the `__fixtures__` of the closest folder above them all. Code folders hold code and specs, nothing else. `e2e/` suites that drive built output sit apart.
- **A new package exists only to manage dependencies or to stop an import cycle.** A feature is a folder, not a package.

## Packages and modules

- **A package or module has one job.** A base package holds contracts; provider packages implement them. Only the composition root names a provider.
- **Each module directory has a `README.md` and `design.svg` at its root**, symlinked to `docs/domain/<module>/` so docs live in one place and stay visible right beside the code.
- **Dependencies run one way.** In an application, a module is split by role: `<module>.contracts` (interfaces, tokens, events and the shapes other modules and clients use), `<module>.domain` (everything that decides — imports no contract types or infrastructure SDKs), `<module>.api` (the edge: providers, adapters, controllers, migrations, handlers, the module's entry) and `<module>.web` (module pages and UI, importing only `*.contracts` and `framework/ui`). `domain ← api → contracts ← web`, and other modules import only `*.contracts`. More in [modules](modules.md).
- **Never create an `infrastructure/` folder.** Storage, HTTP, and third-party adapters belong in `<module>.api/adapters/` (or `core/<domain>/<domain>.api/adapters/`).

### Application layout (four buckets)

Organize an application's `src/` into four top-level buckets (the same layout used in `ledger`):

| Bucket    | Folder           | Purpose                                                                                                                                                        |
| --------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Apps      | `src/apps/`      | Runnable/deployable hosts and composition roots (`web/`, `<app>.api/`). Only the composition root chooses live vs. local/in-memory adapters.                   |
| Framework | `src/framework/` | Strictly domain-agnostic substrate (`kernel/`, `ui/`) that could move to `@decohere/*` with zero knowledge of the business domain.                             |
| Core      | `src/core/`      | Shared, non-removable core domains deployed with the host (e.g. `auth/`, `shell/`), each split by role (`<core>.contracts/`, `<core>.domain/`, `<core>.api/`). |
| Modules   | `src/modules/`   | Functional bounded contexts (`<module>/`), each split by role (`<module>.contracts/`, `<module>.domain/`, `<module>.api/`, `<module>.web/`).                   |

Example tree for a web app with one functional module (`projects`):

```text
src/
  apps/
    web/
      App.svelte
      main.ts                         # composition root: injects live or local adapters
  framework/
    ui/
      theme/
      Badge.svelte
      index.ts
  core/
    auth/
      auth.contracts/
        auth.contract.ts
        index.ts
      auth.api/
        adapters/
          firebase-auth.adapter.ts
          local-auth.adapter.ts
        index.ts
  modules/
    projects/
      README.md
      design.svg
      projects.contracts/
        projects.contract.ts
        index.ts
      projects.domain/                # pure domain; zero contract or SDK imports
        entities/
          project.entity.ts
          project.entity.spec.ts
        values/
          project-progress.value.ts
        repositories/
          project.repository.ts
        index.ts
      projects.api/                   # adapters + provider mapping domain <-> contracts
        adapters/
          firestore-project.repository.ts
          local-project.repository.ts
        providers/
          projects.provider.ts
        index.ts
      projects.web/                   # pages & components; imports contracts + framework/ui
        pages/
          ProjectDashboard.svelte
          ScheduleGrid.svelte
        index.ts
```
