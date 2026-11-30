# Mystic Number Lab — durable run persistence

## Browser persistence adapter

`IndexedDbExperimentPersistence` implements the append-only snapshot store.
`IndexedDbExperimentRunStore` implements the run lifecycle store. Both use the
same versioned IndexedDB database and default database name:

- Database: `mysticos-mystic-number-lab-research`
- Run object store: `experiment-runs`
- Snapshot object store: `experiment-snapshots`
- Snapshot index: `byRunId`

Create both adapters with the same database options and pass them to the
coordinator:

```ts
const snapshots = new IndexedDbExperimentPersistence();
const runs = new IndexedDbExperimentRunStore();
const coordinator = new ResearchPipelineRunCoordinator(runs, snapshots);

// On application teardown:
runs.close();
snapshots.close();
```

The IndexedDB run claim is serialized by a read/write transaction. A run ID is
bound to a canonical request fingerprint. An active lease blocks a competing
worker; an expired lease can be reclaimed, and the lease token fences writes
from the previous owner. Snapshot IDs are append-only: an identical retry is
a no-op, while a different payload under the same ID is rejected.

When a worker restarts after a process interruption, the coordinator resumes
an expired `running` record using its original `startedAt`. It replays stages
and accepts already-committed snapshots only when their content hashes match.
A completed, partial, or failed run is terminal. A deliberate retry after a
terminal failure must use a new `runId`; it does not rewrite the prior run or
its evidence.

Final run persistence checks that every artifact reference resolves to a
snapshot belonging to the same run with the same content hash. The run record
and those references are committed in one IndexedDB read/write transaction.

## Durability boundary

This adapter is durable across tabs, page reloads, and browser restarts for the
same browser profile and origin. It is **not** cross-device synchronization,
server-side backup, or a substitute for a transactional server database.
Browser storage can be cleared or evicted by the user or browser. A production
multi-device deployment still needs a server-backed `ExperimentRunStore` and
snapshot store with equivalent atomic claim, lease fencing, immutable append,
and artifact-reference checks.

The adapter is exported but is not automatically wired into application boot
or a production execution UI. Callers must explicitly construct the stores
and coordinator.

## Browser verification

Run from `ui/command-center`:

```powershell
npm run test:mystic-number-lab:durable-browser
```

The Playwright harness uses a persistent Chromium profile and verifies
competing IndexedDB connection lease exclusion, idempotent snapshot append, changed-payload
rejection, terminal replay, and restoration after the Chromium process exits
and restarts. This command is a local browser verification only; it does not
run through GitHub Actions.
