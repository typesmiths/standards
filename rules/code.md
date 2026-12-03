# Code

How TypeScript is written in a Typesmiths project: classes with one job each, talking through strict interfaces, constructor injection and events. A project's own guide adds what is particular to it and never contradicts this page.

## One class per job

1. **Every thing with state, a lifecycle, more than one implementation or a rule is a class with one job, named for it.** An order, a fill, an account, a router, a clock. One class defines each concept, in the module that owns it. There is no second `Order`, no per-caller copy, and no copy of its rules beside the caller.
2. **An object's behaviour is that object's job alone.** Its state is private, with read-only getters where others need to see it. Others ask it questions or tell it to do something through its methods; nobody reads its fields to decide for it. A calculation is a method on the thing it is about.
3. **What kinds share is an abstract base class**, not a helper module they all import. The base says what every kind must do, and each kind says how: `LimitOrder extends Order`, `CardPayment extends Payment`. A base lives in the module whose kinds extend it, and nothing is shared between modules until a second module really needs it.
4. **Code that only one type needs goes in that type's class.** When something comes in several types (kinds of order, payment methods, exchanges), code shared by all of them calls a method on the object when it needs something type-specific, and never checks which type it has: `order.priceFor(book)`, never `if (order instanceof LimitOrder)`. Then deleting a type deletes all of its code, nothing is left knowing about a type that no longer exists, and adding a type is one new class ([do and don't](dos-and-donts.md)).
5. **Interfaces and tokens sit at boundaries.** A module's published contract (`*.contracts`), a domain's port to an outside system or another module (`.port.ts`), and any abstraction with more than one implementation (`Clock`, `PaymentGateway`) is an interface with a token beside it named `<Thing>Token`; consumers depend on the interface, never on the class. Internal domain services inside one module are concrete `@injectable()` classes injected directly — don't add a one-implementation interface and token just to wrap an internal service.
6. **Collaborators do mechanics or answer questions; they don't decide for their caller.** The trading service knows what a limit order is and places it; whether to place one is the strategy's decision. A wallet sends money where it's told; deciding where is not its job.
7. **Classes talk through constructor injection or events.** A dependency arrives through the constructor as an interface (at a boundary) or a concrete domain service (within the same module). Something that has happened (an order filled, a price moved) is an event its owner publishes and others subscribe to. Nothing looks anything up: no `container.resolve` outside the composition root.
8. **Every running process is a hosted service with a start and a stop.** A poller, a watcher, a scheduled job: one class with `start()` and `stop()`, its schedule and status its own private state; what it does each time is a per-work service ([lifetimes](#lifetimes)).
9. **Many objects of one kind are built by that kind's factory.** Dependency injection makes services, one each; a factory, itself injected, makes the entities or algos there can be many of. Static `create` and `restore` are fine on entities and values with no service dependencies.
10. **Don't split a service for one caller.** If a service is only injected into one other class — and isn't a swappable port or a singleton-to-scoped boundary — fold it into its caller, the entity it computes about, or the subdomain's existing service. Group read projections over the same repositories on one cohesive read service, with batch methods so lists don't query in a loop. Never decorate a class with `@injectable()` and then construct it with `new` ([do and don't](dos-and-donts.md)).

## Methods and state

- **Keep public methods short, like a list of steps.** Each line calls a well-named method and passes its result to the next: `const total = this.totalOf(cart); await this.payments.charge(customer, total);`. Put checks, maths and branches in private methods. In a long method every variable stays visible to the end, so changing one line can quietly change what happens further down.
- **Store a status; don't work it out from other data.** If an account goes through setup steps, save each step: whether it's done, and what it made (or the error). The account's status is then a simple check over its steps. Guessing it from other data (it's set up because its Safes exist) breaks as soon as a step is added.

## Lifetimes

1. **A service lives for one piece of work:** a request, a round, a job's turn. A hosted service (8) is the one that lives as long as the process. Its repositories and unit of work are that piece of work's, injected. Almost everything a request does is per piece of work.
2. **A singleton holds only what belongs to the whole app:** its config, a client, a connection, a stream, how a process runs. Never one piece of work's state, and never a domain fact: a fact that must outlive a piece of work is kept in the database.
3. **A service that starts a piece of work begins a scope** for it through a scope factory it takes in its constructor, resolves the per-work class from that scope, and disposes the scope when the work ends. The factory is the only way a class reaches the container. Resolving a per-work service from the root is an error.
4. **A hosted service is a thin wrapper** around its piece of work: its schedule and how it runs are its own; what it does each time is a per-work service. Shared behaviour goes in a class that uses the current scope.

## Loose functions

A loose exported function is only one of:

- a plugin factory, whose result goes into another tool's list of plugins (`typeOrm()`, Vite's `plugins: [react()]`);
- a decorator (`@injectable()`);
- a `define…` helper whose result is data (`defineConfig`, `defineMigration`);
- an `is…` or `has…` predicate;
- mechanics with no domain meaning (`sleep`, a byte encoder).

Anything that knows a domain word (a price, a fee, a route, a version) is a method on the class that owns that word. A group of related functions is a class, not a namespace object (`export const orders = { place, cancel }`) and not a class of static methods (`OrderUtils`). A `const` typed by an interface (`export const postgres: DatabaseSupport = { … }`) is a value implementing it, not a namespace object.

## Names

Functions do something; everything else is something.

- **Functions and methods are verbs:** `findWorkspaceRoot`, `place`, `build`. A predicate asks a question: `isExpired`, `hasEntry`.
- **Classes, types, values and getters are nouns:** `router.match(…)` reads "router: match"; `order.price` is a property.
- **Plugin factories are named for what they add**, as the tool's own plugins are: `.use(memory({ … }))`, not `createMemoryPlugin()`.
- **Interfaces have no `I` prefix**, as in TypeScript's own libraries: `Clock`, not `IClock`. An implementation is named for how it differs (`SystemClock`, `FixedClock`), and its token is `ClockToken`.
- **Errors are classes whose names end in `Error`**, one per file, thrown and never swallowed.
- Files and folders: [files and folders](files-and-folders.md).

## Errors

- **Throw a named error** a caller can catch by type, never a string or a bare `Error` told apart by its message. Pass the cause on (`{ cause }`).
- **Never silence an error to get past it:** no empty `catch`, no listener that only logs and carries on, no `any` or `@ts-expect-error` to turn a check green. The boundary (a request handler, a process's entry) logs and answers; nothing below it swallows.

## The environment

- **Library and domain code never reads `process.env`.** The entry point or a config source reads the environment once and passes values in. Behaviour that differs between local development and production (such as email delivery versus console logging) is swapped through an interface at the composition root, not a `devMode` boolean flag.
- **No dev-only, test-only, or CI-only branches in production code**, and no side effects on import. Never put auth bypasses (`/dev-sign-in`), debug endpoints, local seeders, or hardcoded secret fallbacks (`process.env.SECRET ?? "dev-secret"`) inside production controllers, services, or hosts — a missing or misconfigured `NODE_ENV` turns them on in production. Dev-only routes, seeders, and fake adapters live in a separate unpackaged dev host or dev-only entrypoint that production code statically cannot import or ship ([do and don't](dos-and-donts.md)).
- **Secrets come from the process environment or a secret store**, never from a committed or local file, and are never printed, logged, or returned in HTTP responses (including one-time sign-in codes and session tokens). Missing required secrets fail startup rather than falling back to a default.

## Language

- ES modules, with `.js` extensions in TypeScript import paths.
- `const`, and `let` only for a value that is reassigned. Never `var`.
- Return early: handle the case that ends a function first, so the main path isn't nested.
- Every `if`, `else` and loop body is a block in braces, even a single `return`. A body without braces looks like it holds the next line too: add a second statement to it, or an `else`, and it silently runs whatever the condition. A project's linter enforces it (`curly: "all"` in oxlint and ESLint).
- One `Map` lookup with a null guard, not `has` and then `get!`.
- Never `import type` a class that is injected through its constructor: the import is erased, and the injector loses the type it reads.

The [do's and don'ts](dos-and-donts.md) show each of these as code.
