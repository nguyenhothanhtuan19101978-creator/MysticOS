# P5.DO.3c.31 — Coordinated Quiescence Barrier Design

**Status: DESIGN ONLY — SOURCE INVENTORY REVIEWED; IMPLEMENTATION AND MACHINE 2 VERIFICATION PENDING**  
**Reviewed main baseline:** 87734d84957e3d45ef2343e64e05c2e8cc89a79d  
**Production: BLOCKED**

## 1. Objective

Define an enforceable maintenance barrier for the four SQLite sources used by LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic:

1. activation pointer database;
2. provider-owned target-pair registry database;
3. active audit database;
4. active archive database.

The P5.DO.3c.30 source-manifest recheck detects observed mutation but cannot prevent a writer from changing a source between sequential checks, or after the final check. P5.DO.3c.31 investigates a cooperative, process-shared write barrier so a diagnostic can run only while all participating mutators are excluded.

This is a design milestone. It does not implement the barrier, change Worker behavior, inspect production data, or authorize an operational freeze.

## 2. Baseline findings

### 2.1 Diagnostic contract today

LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.ts currently:

- accepts the caller-supplied boolean captureAdmissionFrozen: true;
- copies the four database files and present WAL sidecars to a temporary directory;
- fingerprints and hashes DB/WAL/SHM source components;
- opens only temporary copies with SQLite read-only mode and PRAGMA query_only;
- checks source manifests after copying and again after cryptographic verification;
- returns recovery-required when an observed source component changes.

The boolean is an operator attestation, not an enforced lock. Hashes and fingerprints observe state; they do not stop writes.

### 2.2 Worker runtime today

LotteryEvidenceCaptureWorkerRuntime already has useful local lifecycle primitives:

- private admissionBlocked state;
- per-generation capture leases;
- stop() blocks admission and drains leases, but is terminal and retires/closes the active pair;
- refresh() briefly blocks admission while checking the pointer, then reopens admission when unchanged;
- drain timeout preserves busy SQLite handles rather than force-closing them.

There is no public reusable maintenance-pause API, and the runtime's private admission flag does not coordinate independent runtime instances, direct adapter writers, or another process.

### 2.3 Existing backup procedure

XOSOMB_COORDINATED_BACKUP_RESTORE_PLAN.md already describes the operational sequence at a policy level: stop admission, wait for in-flight work, close database connections, then copy a complete recovery set. Its local integration test is synthetic and does not enforce this procedure against live writers.

### 2.4 Repository source-writer inventory (read from main at 87734d84957e3d45ef2343e64e05c2e8cc89a79d)

This is a source-code inventory, not evidence that a production service is running.

| Source / adjacent state | Owning implementation | Observed mutation paths |
|---|---|---|
| Activation pointer | `SqliteLotteryEvidenceCaptureRecoveryActivationStore.ts` | Constructor creates the pointer table. `compareAndSwap()` uses `BEGIN IMMEDIATE` and inserts the initial pointer or updates the current pointer. |
| Target-pair registry | `LotteryEvidenceCaptureRecoveryTargetPairResolver.ts` | Constructor creates the registry table. `register()` inserts a factory-issued pair mapping inside `BEGIN IMMEDIATE`; the recovery orchestrator calls it before pointer promotion. |
| Audit events, chain and outbox | `SqliteLotteryEvidenceCaptureAuditSink.ts` | Constructor creates tables/triggers and calls `backfillMissingChainRows()`, which can insert legacy chain rows. `append()` commits event, chain row and optional pending checkpoint in one DB transaction. `prepareCheckpointBatch()` and `markCheckpointBatchArchivedVerified()` update outbox state. `restoreRecoverySnapshotParts()` inserts events, chain rows and outbox entries into a fresh candidate. |
| Archive | `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.ts` | Constructor creates the archive table/triggers. `append()` inserts the next archive entry under a transaction; `restoreCanonicalEntries()` replays through `append()`. |

The audit/archive and recovery paths contain multi-store mutation boundaries that must be treated explicitly:

- `LotteryEvidenceCaptureWorker.recoverPendingCheckpointArchives()` can move an audit outbox row from pending to prepared, append the corresponding archive entry, verify the persisted archive, and then move the outbox row to archived_verified. A freeze must not enter between these logically related steps. The coordinator must either hold one re-entrant/scoped capability across the complete operation or prove an equivalent operation-level drain.
- `restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()` restores audit state and archive entries sequentially. SQLite cannot atomically commit across the two database files; the recovery contract treats both candidate files as disposable if either phase or read-back fails. The whole candidate restore must be accounted for as one recovery operation.
- `LotteryEvidenceCaptureRecoveryOrchestrator` creates/restores a candidate, registers the pair, then promotes the activation pointer and resolves it again. Registry registration and activation CAS must not be allowed to straddle a diagnostic freeze.
- `LotteryEvidenceCaptureWorker.ensureIndependentRecoveryAnchor()` calls the anchor-advancement flow, which reads the audit chain, archive and outbox, persists/clears a prepared-anchor record, and calls the independent anchor provider. That is an adjacent read/write workflow requiring drain or explicit coordination even though the prepared-anchor database is not one of the four diagnostic sources.

**Construction-time mutation is a hard design constraint.** The activation-store, registry-resolver, audit-sink and archive-provider constructors execute schema DDL; the audit sink can also perform a legacy chain backfill. The candidate-pair factory constructs the audit/archive adapters, so candidate allocation also triggers those writes. A gate added only around public append/CAS methods would leave constructor-time writes outside the barrier. The gate must be established before these adapters are constructed, and schema initialization/backfill must require the same validated gate lease or be moved to an explicit gated initialization phase.

Adjacent state that is not among the four diagnostic source files also needs an explicit boundary decision:

- `SqliteLotteryEvidenceCaptureAttemptLedger.ts` has its own SQLite schema and writes through `reserve()`, `renewLease()`, `markStored()` and `markAudited()`. The Worker runtime receives it as a shared dependency. It is not copied by the read-only diagnostic, but it tracks in-flight capture attempts and cannot be ignored when proving admission is frozen.
- `SqliteLotteryEvidenceCapturePreparedAnchorStore.ts` has its own schema and `persistPrepared()` / `clearPrepared()` mutations. Its state and the external anchor-provider write are outside the four-file diagnostic snapshot; the anchor-advancement workflow must be drained or separately coordinated.
- `FileSystemLotteryEvidenceCaptureImmutableStore.ts` performs content-addressed object publication. It is not one of the four SQLite sources, but capture admission must prevent a new direct capture from publishing objects during a maintenance window if the broader promise is full capture quiescence.

The runtime's public `stop()` is terminal and retires/closes the active generation; `refresh()` only pauses admission during pointer refresh and reopens it when unchanged. Neither is the required reusable maintenance pause/resume API. `XosombCaptureExecutionWorker.execute()` directly coordinates the attempt ledger and audit sink without a Worker-runtime generation lease. The base `LotteryEvidenceCaptureWorker.capture()` is also callable directly; the runtime wrapper is opt-in. The README and XOSOMB production-readiness review state that no production route, scheduler or service composition is registered, so these are code-level direct paths to cover before future wiring—not proof of an active production bypass. The current repository therefore does not establish a real composition root, shared gate-file path, or complete deployed-process inventory.

**Inventory conclusion:** implementation cannot safely begin by wrapping only the four adapter methods. The design must cover constructor/schema writes, the named multi-store operations, direct Worker entry points, and the adjacent attempt/anchor state. Any excluded adjacent store must have a documented, independently enforceable pause/drain guarantee.

## 3. Candidate architecture: cooperative global write barrier

The design candidate is a dedicated process-shared SQLite gate database, separate from the four evidence databases. Every mutating operation must acquire the gate before it begins changing any evidence database and hold the gate until its evidence transaction(s) have committed or failed.

- A normal writer obtains the gate using a SQLite BEGIN IMMEDIATE transaction on the gate database, performs its bounded mutation, then commits/releases the gate.
- A maintenance coordinator obtains the same BEGIN IMMEDIATE gate and holds it for the entire quiesced diagnostic snapshot window.
- Because SQLite permits only one reserved writer at a time for a database, cooperating writers cannot enter while the maintenance transaction owns the gate.
- Acquisition uses a bounded busy timeout. Timeout, malformed gate state, missing gate database, or failed transaction causes a fail-closed result; there is no bypass or best-effort diagnostic.
- The gate database is not one of the four source stores and is not copied as evidence. It is coordination state only.

This is a cooperative barrier. It is enforceable only if every writer is routed through the gate and no process has an alternate direct-write path. SQLite's lock on the gate database does not itself lock the four evidence databases.



### .32 coordinator-core implementation slice

An isolated core implementation now exists in [P5_DO_3c_32_QUIESCENCE_COORDINATOR_CORE_IMPLEMENTATION.md](./P5_DO_3c_32_QUIESCENCE_COORDINATOR_CORE_IMPLEMENTATION.md), with the SQLite lease/freeze coordinator, code-owned participant allowlist and synthetic tests. This does not integrate or gate any existing writer. Machine 2 verification is pending, and stale-owner/process-start reconciliation remains open. The diagnostic still accepts its previous boolean attestation; no operational freeze is available. Production remains **BLOCKED**.

### .31b refinement — guarded adapters and whole-operation scopes

The adapter integration proposal is specified in [P5_DO_3c_31B_ADAPTER_AND_DIRECT_WRITER_INTEGRATION.md](./P5_DO_3c_31B_ADAPTER_AND_DIRECT_WRITER_INTEGRATION.md). It selects a scoped operation context over the durable lease table: top-level Worker/XOSOMB/recovery/checkpoint/anchor workflows hold one lease across all awaited nested steps; adapters validate code-owned participant IDs and reuse that lease; direct adapter calls claim their own lease; constructor DDL/backfill uses a synchronous bootstrap participant. The diagnostic boolean is replaced by a runtime-validated freeze capability. This remains design only.

### .31a refinement — normal operation uses durable lease rows

The initial long-lived `BEGIN IMMEDIATE` gate transaction above is not selected as the normal-operation lease mechanism. The preferred refinement is to claim/release durable operation-lease rows using short coordinator transactions, while a persisted `OPEN → FREEZING → FROZEN` state transition blocks new claims and drains existing operations. This permits concurrent ordinary captures without holding a coordinator SQLite write transaction across network, signing or other asynchronous work. The design is specified in [P5_DO_3c_31A_QUIESCENCE_COORDINATOR_AND_LEASE_MODEL.md](./P5_DO_3c_31A_QUIESCENCE_COORDINATOR_AND_LEASE_MODEL.md).

The maintenance state and lease table remain cooperative: all protected top-level and direct mutating entry points must acquire a valid operation lease before side effects. The SQLite coordinator database is shared only by processes on the same local host/volume; this is not a multi-host lock. The .31a document is a design proposal, not implemented code or operational authorization.

## 4. Required freeze protocol

The intended ordering is:

1. **Close capture admission.** A reusable runtime maintenance-pause operation prevents new capture leases without retiring or closing the active generation.
2. **Drain accepted captures.** Wait for every already-issued capture lease to finish. A timeout leaves the diagnostic unstarted and all database handles open.
3. **Acquire the global write barrier.** Wait for any in-flight recovery/registry/audit/archive writer that participates in the same gate to finish, then retain the gate transaction.
4. **Verify participant coverage.** The coordinator must prove that every configured writer class is registered and that the gate is held by the current freeze owner/epoch. Unknown or missing participants fail closed.
5. **Capture the four source DB/WAL/SHM manifests and copy DB/WAL files.** Keep the gate held across all copies, SQLite verification, cryptographic verification and the final source-manifest recheck.
6. **Release the gate and reopen capture admission only after the diagnostic has fully returned and the coordinator confirms a clean release.** If diagnostic or release fails, leave admission blocked and report recovery-required; do not silently resume.
7. **Record a bounded receipt.** Include freeze epoch, owner/process identity, four source identities, pointer generation and pair IDs, start/end UTC, drain result, barrier acquisition/release result and diagnostic report digest. Do not include secrets or event payload bodies.

The admission pause must happen before taking the global barrier: active captures may need the barrier to finish. Taking the barrier first could deadlock while waiting for capture leases that are themselves blocked trying to enter the barrier.

## 5. Required mutation coverage

Before implementation can be accepted, enumerate and gate every mutating entry point, including at minimum:

- Worker capture operations and any direct Worker invocation path;
- audit event append and audit-chain append;
- checkpoint/outbox state transitions;
- archive append and archive verification-state updates;
- activation pointer compare-and-swap and any initialization/write path;
- target-pair registry registration or mutation;
- recovery restore writes into candidate audit/archive databases;
- any maintenance, migration, repair, compaction, or cleanup path that can alter these files.
- constructor-time schema DDL, triggers, indexes, and legacy backfill before adapters become available;
- the attempt ledger and prepared-anchor workflow, or an explicitly reviewed pause/drain mechanism proving they cannot outlive or bypass capture admission;
- direct Worker execution paths and filesystem object publication that can continue without a runtime generation lease.

A writer must hold the gate for the complete mutation boundary, not merely check a boolean before starting. Nested calls must reuse the existing lease rather than deadlock by trying to acquire the same SQLite gate recursively. Multi-database operations must hold one gate lease across all affected database transactions.

Any writer that can bypass the gate invalidates the quiescence guarantee. A process-local mutex or the Worker runtime's private admission flag alone is insufficient.

## 6. Diagnostic API boundary

The current public boolean captureAdmissionFrozen is not proof of a lock. The implementation design should replace the boolean-only contract with a coordinator-owned freeze capability or a wrapper such as:

    await quiescenceCoordinator.withFrozenEvidenceSources(async (freeze) => {
      return createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic({
        freeze,
        activationDatabasePath,
        targetRootDirectory,
        anchor,
        anchorTrustedKeys,
        archiveTrustedKeys,
      });
    });

The freeze capability must be validated at runtime by coordinator-owned state, not accepted solely because an object has the expected TypeScript shape. The diagnostic must verify the lease remains held for its entire copy, verification and final-manifest-check interval. A caller-provided boolean must no longer be sufficient.

The exact public API, capability validation and error model remain design decisions until all writer call sites have been inventoried.

## 7. Failure behavior

| Condition | Required behavior |
|---|---|
| Capture admission cannot be paused | Do not acquire/copy; fail closed |
| Existing capture leases do not drain before deadline | Do not copy; preserve handles; return drain-pending |
| Gate database missing, malformed, busy past deadline or unavailable | Do not copy; remain admission-blocked |
| Writer bypasses gate or participant coverage is incomplete | Reject freeze; no diagnostic |
| Source DB/WAL/SHM changes while barrier is held | Return recovery-required; preserve all sources |
| Diagnostic verification fails | Return recovery-required; release only through coordinator finalization |
| Gate release cannot be confirmed | Keep admission blocked; require operator reconciliation |
| Process crashes while holding gate | SQLite releases its transaction lock; next startup must fail closed until gate state and all source stores are revalidated |

No failure path may force-close a busy pair, rewrite an activation pointer, mutate a registry, retry a recovery promotion, or delete candidate/source evidence.

## 8. Acceptance tests required before operational use

All tests must use temporary synthetic databases and isolated directories.

1. **Writer exclusion:** pause is held; each writer class attempts a mutation; prove it cannot enter until release.
2. **Drain ordering:** an in-flight capture holds a lease; freeze blocks new captures and waits for the old lease; no deadlock when that capture needs the global gate to finish.
3. **Concurrent recovery mutation:** activation CAS and registry registration cannot overlap the diagnostic freeze.
4. **Multi-store writer:** a synthetic operation that writes audit and archive holds one gate lease across both commits; freeze cannot enter between them.
5. **Missing participant:** omit one writer registration and prove freeze refuses to report success.
6. **Timeout:** held writer prevents freeze acquisition; no source copy starts and no handles are closed.
7. **Crash/restart:** terminate a synthetic gate owner and prove the next coordinator does not infer a successful completed diagnostic from stale metadata.
8. **Lease ownership:** wrong owner, stale epoch, forged capability and double release all fail closed.
9. **No bypass:** tests enumerate every exported mutation entry point and assert gate participation; source review must accompany tests.
10. **End-to-end:** while the freeze capability is held, run the populated diagnostic fixture and verify source bytes remain unchanged; after release, prove writers can resume.
11. **Regression:** retain all existing diagnostic, runtime, orchestrator, activation, registry, audit, archive and feature-folder tests.
12. **Type safety:** run tsc -p tsconfig.lottery-worker.json --noEmit.
13. **Constructor/bootstrap barrier:** create/open each SQLite adapter while maintenance owns the gate; prove DDL and legacy backfill cannot bypass or deadlock the gate, including recovery-candidate factory construction.
14. **Adjacent/direct execution coverage:** prove attempt-ledger transitions, prepared-anchor advancement, direct Worker/XOSOMB execution and filesystem publication are either blocked/drained or explicitly outside the freeze guarantee with a separate enforceable control.

Tests alone cannot prove absence of an unenumerated writer. The source-callsite inventory and independent code review are mandatory acceptance evidence.

## 9. Explicit limitations and non-goals

- The gate coordinates only writers that use it. It does not prevent an administrator, external process, filesystem tool, or uninstrumented code path from modifying source files directly.
- A gate transaction is not a hardware or filesystem WORM control and does not provide independent custody.
- This design does not establish atomic power-loss durability, backup replication, RPO/RTO, or off-host recovery.
- It does not create a production scheduler, service, endpoint, cloud resource, external transfer, credential, or key.
- It does not authorize live capture, recovery mutation, or a production incident runbook.

## 10. Exit criteria and next implementation slice

P5.DO.3c.31 remains DESIGN ONLY until the following are complete:

- [ ] Enumerate every source-store mutation call site and owning adapter.
- [ ] Confirm all writers can share one process-independent gate database and compatible lifecycle.
- [ ] Confirm no supported direct-write path bypasses the gate.
- [ ] Define gate bootstrap ordering so no constructor-time DDL/backfill can run before or outside the gate.
- [ ] Decide whether attempt-ledger and prepared-anchor state join the gate or use separate admission/drain controls; include filesystem object publication in the full-quiescence boundary.
- [ ] Inventory the direct Worker/XOSOMB execution paths and document the production composition root/process/file-path model; the current repository has no registered production composition.
- [ ] Decide the runtime pause/resume API and failure semantics without changing existing callers.
- [ ] Decide gate transaction ownership, timeout, crash recovery and nested-lease semantics.
- [ ] Review the design against Windows/NTFS behavior and the repository's supported process model.

Only after these checks should a separate implementation slice add the coordinator and retrofit writers. Do not add a freeze boolean or expose an operational switch as a substitute for the barrier.

**Current disposition:** the .30 Vitest and TypeScript checks are recorded as passing on Machine 2. Source-code inventory was reviewed against main SHA `87734d84957e3d45ef2343e64e05c2e8cc89a79d` and recorded above. This is not runtime or production validation; no .31 implementation or test result is claimed. The constructor-time mutation, adjacent-store scope, direct-execution coverage, shared gate path and Windows/process-model questions remain open. Production remains **BLOCKED**.
