# Change persistent state safely

Use the sections on reads, edits and external effects in `modules.md`. For editors, also open the store rules in `ui.md`. Pick the steps that apply to this operation.

1. Trace one command from caller to durable state and back to the next read. List the fields owned by the editor, other users, background jobs and external systems. Identify whether a missing field means keep, default or clear.
2. For a shared edit, open two clients on the same version. Save a change from one, then submit the other's original snapshot plus its intended change. Prove that independent edits survive and competing edits leave the second draft recoverable. Exercise create with the same ID twice.
3. For a draft, inspect both the live and staged reads. Preview a new entry and a removed entry. Change live data before publishing. Check publication, conflicts and rollback, including related records that remain shared.
4. For migration, compare source and destination by stable ID before writing. Exercise the read and subscription paths first. Test both records present, an interrupted write, a concurrent edit and a second run.
5. For external effects, pause after the provider accepts a step. Lose the response, restart the caller and repeat the command. Inspect both the provider's effect count and the saved progress. Exercise confirmed rejection, one matching result and an uncertain result separately. For deletion, fail storage and metadata updates in turn.

For a partial transfer, rehearse with a shared record, a changed record, a destination-only attachment and a source that has its pointer but omits its bytes. Verify a recoverable backup, recheck the destination at commit and compare counts, contents, history and links from a fresh reader afterwards.

For account preferences, start with an empty server record and a stale browser cache. Check a second device, a blocked cache, independent edits and a late response after an edit. For summary and detail screens, change data in another session and trigger the real refresh action without navigating away. Compare both views at the same revision.

Use the [testing loop](../../decohere-testing/SKILL.md). Keep provider calls outside automatically retried transactions. Record which cases require operator reconciliation and how to recognise them.
