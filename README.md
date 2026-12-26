# Typesmiths standards

The rules every Typesmiths TypeScript project follows: classes with one job each, talking through strict interfaces; files named for what they hold; modules cut by domain; tests beside the code. Each project installs them as a package and takes new versions as dependency updates, so a rule changes in one place and reaches every project through its own pull request and CI.

**[Read the rules](rules/)**, starting with [code](rules/code.md). Copy from the [samples](rules/samples.md); check against the [do's and don'ts](rules/dos-and-donts.md).

## Use it in a project

1. **Install it** as a dev dependency:

   ```bash
   pnpm add -D @decohere/standards
   ```

   Until the first npm release, install a tag from GitHub instead: `pnpm add -D github:typesmiths/standards#v0.1.0`.

2. **Point the project's agents at it.** In `AGENTS.md`, before the project's own rules:

   ```markdown
   Before changing code, use the decohere-standards skill to select the relevant rules and task guide.
   For code or test edits, use decohere-testing. Without skill discovery, start at
   `node_modules/@decohere/standards/skills/decohere-standards/SKILL.md`.
   This file adds project-specific details.
   ```

   Claude Code can share this entry point by importing `@../AGENTS.md` from `.claude/CLAUDE.md`.

3. **Take updates automatically.** Add `.github/dependabot.yml`, or add this entry to it:

   ```yaml
   version: 2
   updates:
     - package-ecosystem: npm
       directory: /
       schedule:
         interval: daily
       allow:
         - dependency-name: "@decohere/standards"
   ```

   Each new version arrives as a pull request. The [changelog](CHANGELOG.md) in it says what changed; CI runs the project's own checks against it.

4. **Run `pnpm exec standards link` after installing or upgrading.** It links `docs/standards`, the shared agent rule and each packaged skill in `.agents/skills` and, for projects with `.claude`, `.claude/skills`. Commit new relative links. Local files are preserved. Use `pnpm exec standards link --check` to detect a missing or conflicting link without writing. Both commands accept a custom rules directory.

   The [router](skills/decohere-standards/SKILL.md) opens a short guide for a control, page, dialog or controller route as needed. The [testing skill](skills/decohere-testing/SKILL.md) covers watch mode and verification. The [branch preview skill](skills/decohere-branch-previews/SKILL.md) covers isolated dev environments, reusing a writable snapshot across commits and cleaning up on expiry. The [chat status skill](skills/decohere-chat-status/SKILL.md) checks progress in another local Codex chat by title or thread ID. Add a guide for a step in an existing workflow. Give a workflow its own skill when it has a distinct trigger and is useful on its own.

5. **Keep the project's own guide short.** It lists what is particular to the project (its modules, extra file roles, where it differs on purpose) and links here for everything else. It doesn't copy these rules: a copy drifts.

6. **Wire up the mechanical checks in CI.** Rules that aren't checked drift. Turn on:
   - linter rule `curly: "all"` ([code](rules/code.md#language));
   - dead-code checks (`knip` and `knip --production`);
   - boundary scripts: no importing another module's `*.domain` or `*.api`, no cycles between subdomains in `domain/`, no `process.env` in `*.domain`, and every HTTP route declares `@Authorize` or `@AllowAnonymous`. Any check that exempts test files should exempt both `*.spec.ts` and `__fixtures__/`.

## Versions

Semantic versions. A patch rewords without changing a rule. A minor adds a rule or an example. A major changes or removes a rule, so code that followed the old one breaks the new one; its changelog entry says what to change. Before 1.0, a minor may also change a rule.

## Change a rule

Follow the [shared rule workflow](rules/agents.md#changing-a-rule). Say which project showed the need, and give the shape to write and the one to avoid. Add its lines to the [changelog](CHANGELOG.md). Changes collect on `main`; a release is a pull request from `main` into `release` with the version raised, and merging it puts it on npm ([publish](.github/workflows/publish.yml)), so `release` is what's on npm.

## Working on this repo

Open the folder in VS Code and choose **Reopen in Container**: the [dev container](.devcontainer/devcontainer.json) is Decohere's published image (Node and pnpm), and runs `pnpm install`; nothing is installed on the host. [AGENTS.md](AGENTS.md) has the instructions. `pnpm check` runs Prettier and checks every relative link.
