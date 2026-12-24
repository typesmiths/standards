# Verify fixtures and releases

Start with local verification and deployment in `agents.md`. Choose the relevant path. Use disposable infrastructure and the project's verification commands.

## Load fixtures

1. Trace the command through configuration, authentication and the actual data adapter. Identify any inherited URL, credential, redirect or default that could select another target.
2. Use a fake destination that records operations. Prove a missing flag, conflicting override or non-empty destination results in zero writes. Include a conflict in the final dataset.
3. On an explicitly disposable target, check creation order for linked records, read back the result and repeat the command. Document the expected reset or refusal behaviour.

## Change a build or deployment

1. Identify which shell, runtime, modules, styles and API versions must work together. Trace a shared dependency through the build plan and the output files.
2. Install a built release in an isolated browser. Change the files available on the server. Reopen the cached client and visit a previously unopened screen. Confirm that its code and styles load as a set or it recovers through an update. Check a fresh client too.
3. Simulate a failed or skipped deployment followed by a narrower change. Verify the plan includes all outstanding work. Fail a prerequisite and verify dependent jobs wait.
4. Report which checks used built files, simulated services or workflow inspection. Keep real deployment separate from verification.
