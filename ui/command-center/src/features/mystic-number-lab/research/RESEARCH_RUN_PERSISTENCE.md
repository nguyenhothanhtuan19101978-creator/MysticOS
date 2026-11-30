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
worker; an expired lease can be reclaimed. Lifecycle updates, lease renewal,
and snapshot appends validate the run ID, lease token, and unexpired lease.
Snapshot append checks the run lease and writes the snapshot in one transaction
spanning both object stores, so a worker that lost its lease cannot append after
a takeover. Snapshot IDs are append-only: an identical retry under a valid
current lease is a no-op, while a different payload under the same ID is rejected.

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
competing IndexedDB connection lease exclusion, idempotent snapshot append,
changed-payload rejection, stale-worker snapshot fencing after lease takeover,
terminal replay, and recovery after interruption both before and after a
snapshot commit. It closes and relaunches Chromium to verify persisted run and
snapshot recovery. This command is a local browser verification only; it does
not run through GitHub Actions.

## Local verification record

Verified on the Windows development machine (Node.js 24 / npm 11, Vitest
4.1.10) after the durable fencing and browser-harness fixes:

- Vitest: 4 files passed, 36 tests passed:
  - `ResearchPipelineRunCoordinator.test.ts` — 8
  - `ConditionalMonteCarloRollout.test.ts` — 10
  - `ResearchPipelineRunService.test.ts` — 5
  - `ExperimentRunContracts.test.ts` — 13
- Production build: TypeScript project build and Vite production build
  completed successfully (1,195 modules transformed). Vite emitted a
  non-fatal chunk-size advisory for bundles larger than 500 kB.
- Durable browser harness: `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`.

The browser run reported successful competing-worker exclusion
(`busy`), request-hash conflict detection (`conflict`), identical snapshot
idempotency, changed-payload rejection, stale-worker snapshot/renewal/state
write rejection, expired-lease rejection, missing-fence rejection, and
mismatched-run rejection. Restart recovery restored the completed run and
verified its snapshot hash. Recovery checks also reacquired leases after
interruption both after a snapshot commit (one snapshot retained) and before
a snapshot commit (zero snapshots present).

These are local verification results supplied from the development machine;
they are not GitHub Actions results. Re-run the commands after subsequent
changes before treating this record as current for a later revision.
