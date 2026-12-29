# The rules

The core rule comes first: [model the real-world process](modules.md#model-the-real-world-process). Code describes how the business works, not how the database or other infrastructure works; every other rule serves that.

Before changing code, use the [standards skill](../skills/decohere-standards/SKILL.md) to pick the relevant sections. For a full introduction, read in this order.

1. [Code](code.md): one class per job, loose functions, names, errors, the environment.
2. [Files and folders](files-and-folders.md): `<thing>.<role>.ts`, subdomains then kinds, packages.
3. [Modules](modules.md): model the real-world process first; then bounded contexts, contracts and events, the layout of an application module, HTTP.
4. [UI](ui.md): a web client cut into the same modules; thin pages, one store per module, the domain deciding, modules meeting in the shell.
5. [Tests](tests.md): beside the code, through the public face, stand-ins and shared cases.
6. [Changing existing code](changing-code.md): how a project that doesn't follow the rules yet gets there.
7. [Agents](agents.md): worktrees and manager-chat merges, local verification before push, dev port ownership, CI deploys, issues and pull requests, thin project guides.

Then copy from [samples](samples.md) and check your change against the [do's and don'ts](dos-and-donts.md).

Use the [shared rule workflow](agents.md#changing-a-rule) when a standard needs to change. Follow the project guide for local commands, domain facts and approved differences.
