---
name: decohere-branch-previews
description: >-
  Design, run, update or retire a disposable branch preview in dev. Use when a change
  needs an isolated writable database, especially for data-heavy apps, production bug
  reproduction, migration rehearsals or repeated testing against a large snapshot.
---

# Disposable branch previews

Keep the data near its source. **Copy once per experiment and redeploy code against the
same working database.** A developer should be able to test the next commit without another
large download, a merge or a change to the shared dev deployment.

## Choose a starting point

Read the project's preview commands, data policy and deployment guide. Establish the
commit, source, permitted destination, access and expiry before provisioning. A request
to design the workflow alone grants no authority to create resources or copy data.

| Source              | Choose it when                                           | Verify before testing                                                           |
| ------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Fresh               | Testing first use, initial migrations or an empty state  | Only the intended baseline and fixtures exist.                                  |
| Dev snapshot        | Extending work already present in shared dev             | The expected records and schema version are present.                            |
| Production snapshot | A defect depends on real history, volume or distribution | The copy is permitted in dev and reproduces the symptom on the baseline commit. |

Prefer the least sensitive source that can answer the question. If production data cannot
enter dev, use an approved sanitized extract or representative fixtures. Preserve the
relationships, ordering and scale that make the issue observable. Never silently switch
sources when a restore fails.

## Start and verify

1. Use the project's supported preview workflow. When building one, separate operations
   for starting, updating, resetting and ending a preview. Keep provider details and
   commands in the consuming project's guide.
2. Give each preview its own identity, private access, writable storage and expiry. Set a
   provider-enforced deadline or independent cleanup job **before** starting the copy.
   Bound runtime and storage. Include partial starts and abandoned sessions.
3. Take a consistent point-in-time copy with a short-lived read-only identity. For large
   datasets, prefer a writable clone when available or stream a restore within the approved
   region. Keep data out of laptops, build contexts, logs and CI artifacts. Check sequences,
   related files and any excluded data needed by the workflow.
4. Separate trusted provisioning from branch execution. Never give branch code the source
   credentials. Admit only trusted code to sensitive copies. Restrict outbound traffic,
   isolate queues and storage, and substitute safe adapters for payments, messages and
   other external actions. Pause unrelated workers and schedules.
5. Show the source, snapshot time and running commit. Verify the destination identity
   before migrations or writes. Check a representative record through the app, then make
   and reread a harmless change confined to the preview. Fail closed if isolation is uncertain.

## Iterate deliberately

- **Update** the app to a new commit while keeping the database and original expiry.
  Verify the running revision and the local edit. Reuse the build cache where practical.
- **Reset** from the same baseline for repeatable comparisons. **Refresh** from a newer
  source only when newer data matters. Warn before discarding edits and get confirmation
  if their loss was not requested.
- For migration rehearsals, restore the pre-migration state and run the real migration
  path. Automatic schema synchronization can hide a broken migration.
- Capture the failing case as a small sanitized regression test. Promote code, migrations
  and reviewed repair procedures through the project's release process. Never synchronize
  the working database back to its source.

## End and account for the preview

Delete on explicit stop, failure and expiry. Make cleanup safe to repeat and scope it to
the preview ID. Verify removal of compute, disks, clone dependencies, temporary exports,
credentials and routes. If a shared source had to wake, coordinate with deployments and
return it to its previous state only while holding the project's lock.

Report the tested commit, source and age, result, limitations and cleanup status. During an
active handoff include the private access instructions, update command and deadline. If
cleanup fails, give the remaining resource IDs and recovery action. Distinguish temporary
usage charges from ongoing costs and verify deletion before claiming costs have ended.
