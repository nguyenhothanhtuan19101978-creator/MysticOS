# P5.DO.3c.31b — Adapter and Direct-Writer Integration Design

**Status: DESIGN ONLY — IMPLEMENTATION AND MACHINE 2 VERIFICATION PENDING**  
**Reviewed main baseline:** e38dad5885d90a9f2e9777f4fcef81653b015532  
**Parent:** P5_DO_3c_31_COORDINATED_QUIESCENCE_BARRIER_DESIGN.md  
**Lease model:** P5_DO_3c_31A_QUIESCENCE_COORDINATOR_AND_LEASE_MODEL.md  
**Production: BLOCKED**

## 1. Decision

Adopt a **scoped operation context over the durable operation-lease coordinator** for adapter integration.

- A top-level operation claims one durable row before its first relevant side effect and retains it until every awaited sub-operation is complete.
- Nested adapter calls validate their code-defined participant ID against the current scoped operation and reuse the same lease; they do not claim another row.
- A mutating adapter method called directly without a parent scope obtains its own short-lived top-level lease for that direct mutation.
- The lease is a process-shared durable coordinator row. The scoped in-process context only propagates and validates the capability; it is not the cross-process lock.
- A freeze atomically closes new claims, waits for all existing operation rows to drain, then gives the diagnostic a coordinator-owned freeze capability.
- No adapter or operation can bypass the coordinator by omitting a constructor argument, passing a boolean, or supplying an arbitrary participant string.

This document chooses an implementation direction; it does not add code, create a coordinator database, initialize evidence stores, or enable maintenance mode.

## 2. Scoped context mechanism

### 2.1 Selected propagation method

Use Node.js AsyncLocalStorage inside the coordinator module to propagate one active operation capability through awaited nested calls. It is an in-process convenience only.

A context should carry only opaque runtime references/identifiers:

- coordinator instance identity;
- lease ID and epoch;
- operation kind;
- code-defined allowed participant set/digest;
- active/released state.

Do not serialize an operation capability into SQLite, logs, reports or IPC. Durable rows contain lease metadata only, not capability secrets.

Every participant wrapper must validate all of the following before mutation:

1. current context exists;
2. it belongs to the same coordinator instance;
3. its lease is still active and matches a durable row/epoch;
4. coordinator mode permits that already-admitted lease to finish;
5. requested participant ID is included in the code-defined operation policy;
6. the participant invocation has not been detached beyond the owning operation's awaited lifetime.

When the top-level callback settles, mark its context released and delete the durable lease in a short coordinator transaction. A detached task that inherited the async context must fail its next participant check after release. It must never continue to mutate under a completed parent lease.

### 2.2 API shape (illustrative, not final source)

    await coordinator.runOperation("lottery-worker.capture", async () => {
      return worker.captureWithinOperation(request, captureAttemptId);
    });

    // Adapter methods validate/reuse the current operation context.
    await coordinator.runParticipant("audit.append", async () => {
      // bounded audit mutation
    });

    // A direct adapter invocation with no current parent context obtains
    // a one-participant lease before executing its mutation.
    await auditSink.append(event);

The operation kind and participant IDs resolve through a code-owned immutable manifest. Public callers cannot pass an arbitrary allowedParticipants array or declare their own participant as covered.

Synchronous adapter bootstrap/DDL needs a synchronous participant scope backed by the coordinator's synchronous SQLite client. It must use the same durable row and state transitions as async operations, and release before returning from the synchronous callback. Claim and release use separate short transactions. If sync acquisition cannot complete within its bounded busy wait, constructor initialization fails closed.

### 2.3 Nested calls vs direct calls

The wrapper distinguishes these cases:

| Invocation | Required behavior |
|---|---|
| Nested mutator inside a permitted top-level operation | Validate participant and reuse exact parent lease |
| Direct mutator without context | Claim a one-participant durable lease, mutate, release |
| Nested mutator not allowed by parent operation policy | Fail closed; do not silently widen the parent lease |
| Context belongs to another coordinator instance | Reject |
| Released/stale context | Reject |
| Detached asynchronous task tries to write after owner callback settled | Reject |
| Process/worker thread without propagated context | Claim its own durable lease or fail if mode is not OPEN |
| Freeze is FREEZING/FROZEN/RECOVERY_REQUIRED | Reject new lease; existing pre-freeze lease may finish its declared participant work |

The direct-mutator fallback is essential: it means an adapter remains protected even when called outside the normal Worker composition. Multi-store operations must still create a top-level operation around their entire sequence so they do not fragment into individually leased writes.

## 3. Code-owned participant policy

Use a versioned source-controlled manifest with a digest. A caller cannot dynamically register a missing participant to make a freeze appear complete.

The initial manifest must include, at minimum:

| Participant ID (proposed) | Owning entry point / adapter |
|---|---|
| capture.worker.runtime | LotteryEvidenceCaptureWorkerRuntime.capture() admission + generation lease wrapper |
| capture.worker.direct | LotteryEvidenceCaptureWorker.capture() complete logical capture |
| capture.xosomb.direct | XosombCaptureExecutionWorker.execute() complete logical XOSOMB execution |
| attempt.bootstrap | SqliteLotteryEvidenceCaptureAttemptLedger schema/index creation |
| attempt.reserve | reserve() |
| attempt.renew | renewLease() |
| attempt.mark-stored | markStored() |
| attempt.mark-audited | markAudited() |
| audit.bootstrap | audit tables/triggers and legacy chain backfill |
| audit.append | append() event + chain + optional checkpoint outbox write |
| audit.outbox.prepare | prepareCheckpointBatch() |
| audit.outbox.acknowledge | markCheckpointBatchArchivedVerified() |
| audit.restore | restoreRecoverySnapshotParts() |
| archive.bootstrap | archive table/triggers |
| archive.append | append() |
| archive.restore | restoreCanonicalEntries() full replay boundary |
| activation.bootstrap | activation pointer schema |
| activation.cas | compareAndSwap() |
| registry.bootstrap | target-pair registry schema |
| registry.register | register() |
| recovery.factory | candidate directory + paired adapter initialization |
| recovery.restore | both-file snapshot restore and exact read-back |
| recovery.orchestrator | complete recover() flow: create → restore → register → CAS → resolve/read-back |
| anchor.prepared.bootstrap | prepared-anchor table |
| anchor.advance | complete local + external anchor advancement, including prepared persist/clear and provider CAS/read-back |
| object.publish | filesystem immutable object putIfAbsent() |
| diagnostic.freeze | owner-only freeze/diagnostic capability, not an ordinary operation lease |

The real manifest may split/merge IDs after source review, but its version and digest must be explicit. No runtime plugin-style registration. Tests must assert every participant constant is referenced by the intended entry point and that no required participant is absent from the manifest.

## 4. Integration map by source and module

### 4.1 Worker and runtime capture

**LotteryEvidenceCaptureWorker.capture()**

- Wrap the complete public capture operation in capture.worker.direct.
- Keep the scope open from before attempt-ledger reservation and request processing until after immutable object publication, audit append, checkpoint draining, optional independent-anchor advancement and final audited transition.
- Refactor the current method body into a private/in-scope implementation if needed; do not create a second public unguarded path.
- Reclaimed stored/audited attempts must still follow the guarded public boundary; read-only audited return may use a narrower read-only path only if reviewed not to mutate any protected state.

**LotteryEvidenceCaptureWorkerRuntime.capture()**

- Acquire the durable operation lease before or atomically with the runtime generation lease. The design should acquire global admission first, then pin the active generation, so FREEZING rejects before any runtime/Worker work starts.
- Keep both the operation lease and generation lease through completion.
- Worker-level wrapping sees the same async context and reuses the same operation row.
- Keep stop() terminal; add a separate maintenance-pause/resume API only in a later reviewed implementation slice. Do not overload stop() or refresh().
- Drain timeout preserves the existing no-force-close invariant.

### 4.2 XOSOMB direct execution and shared attempt/object stores

**XosombCaptureExecutionWorker.execute()**

- Wrap the full execute path in capture.xosomb.direct, not only audit.append().
- The lease begins before the first attempt-ledger get/reserve or transport side effect and remains through adapter execution, object publication, ledger markStored, audit append and ledger markAudited.
- The existing process-crash replay/idempotency behavior must remain unchanged.
- A freeze must not count only the main LotteryEvidenceCaptureWorker runtime: XOSOMB uses a separate direct execution class and must be represented independently in the manifest.

**Attempt ledger and immutable object store**

- Each mutating ledger method and filesystem putIfAbsent() validates its participant under the current operation context. A direct method call obtains a one-participant lease.
- The capture/XOSOMB top-level scope ensures the lease persists over the entire multi-step operation, not merely one SQL statement or filesystem call.
- listAll(), get() and object inventory/read-only integrity methods remain read-only.
- The immutable store is included in full capture quiescence even though it is not one of the four SQLite files in the diagnostic report.

### 4.3 Audit sink and archive provider

**Audit sink**

- Guard event + chain + optional checkpoint creation in append() as one participant call/transaction.
- Guard outbox state changes in prepareCheckpointBatch() and markCheckpointBatchArchivedVerified().
- Guard restoreRecoverySnapshotParts() as a candidate restore participant.
- Guard constructor schema/trigger setup and possible backfillMissingChainRows() as bootstrap work.
- verifyChain(), getChainHashAtSequence(), get(), listPendingCheckpointBatches(), verifyCheckpoint() and exportRecoverySnapshotParts() are read-only and do not independently claim mutation leases.
- Review createCheckpoint(): its current BEGIN IMMEDIATE is a read/verification transaction, not a data mutation. Change to a read transaction if supported and separately tested; otherwise document its lock effect. It must not be mistaken for a write participant.

**Archive provider**

- Guard append() across its compare-and-append operation and SQLite insert.
- Guard restoreCanonicalEntries() across the entire replay/read-back loop; nested append() reuses the same lease.
- Guard constructor DDL/bootstrap.
- Reader get() / list() and verified export reads remain read-only.

**Checkpoint drain boundary**

The public LotteryEvidenceCaptureWorker.recoverPendingCheckpointArchives() performs the logical outbox → archive → verification → outbox acknowledgement sequence. Wrap the whole method as a named top-level checkpoint-recovery operation with both audit and archive participants. Nested adapter calls reuse that lease. Do not let each step acquire and release independently.

### 4.4 Recovery factory, registry, activation and orchestrator

**Target pair factory**

- create() must be nested inside the full recovery.orchestrator operation when called from recovery.
- Candidate directory creation and both adapter initializations are within recovery.factory / bootstrap coverage.
- A direct factory call obtains its own recovery-factory operation lease; candidate construction still cannot bypass coordinator admission.

**Registry**

- register() validates registry.register.
- resolve() remains read-only, but resolver construction/schema initialization requires registry.bootstrap.
- Registry insertion and activation pointer promotion must be under one outer recovery.orchestrator lease.

**Activation**

- compareAndSwap() validates activation.cas; a direct CAS obtains its own lease.
- promoteLotteryEvidenceCaptureRecoveryCandidate() must expose only a guarded entry point or be explicitly scoped by the orchestrator. Its exact re-export/verification/CAS/read-back sequence should not be split across independent leases.
- recover() on the orchestrator holds one lease across preflight, target allocation, restore, registration, promotion and fresh resolution.
- resolveCurrent() is read/verification behavior; it must not be falsely counted as an activation mutation. Any store it opens must already have completed guarded bootstrap.

### 4.5 Restore helpers and candidate databases

**restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()**

- Treat the complete audit + archive restore and exact-byte/trust read-back as one recovery.restore logical operation.
- Its audit and archive adapter mutations reuse that lease.
- Keep the existing fail-closed rule: if either store restore/read-back fails, both candidate DBs are disposable and never activated/reused. Do not delete them automatically.
- The orchestrator's outer recovery lease remains active until candidate disposition, registry/activation result and post-commit read-back are settled.

### 4.6 Independent anchor and prepared-anchor state

**advanceLotteryEvidenceCaptureIndependentRecoveryAnchor()**

- Wrap the full flow as anchor.advance, including audit/archive/outbox validation, prepared-statement persistence, external provider compare-and-append, exact provider read-back, signature verification and prepared-state clear.
- SqliteLotteryEvidenceCapturePreparedAnchorStore.persistPrepared() and clearPrepared() validate participants; direct invocations acquire their own lease.
- The external provider write cannot be locked by the local SQLite file. The process-shared operation lease only coordinates participating local processes. It must remain held while the external request is in flight.
- Any provider timeout/ambiguous response leaves the operation lease until the method resolves/fails; a process crash leaves a stale lease requiring reconciliation. Do not clear prepared state automatically.
- Anchor advancement is adjacent state, not part of the four local diagnostic DB copy set. Including it in full capture quiescence is a deliberate broader safety boundary.

## 5. Constructor/bootstrap integration

The following constructors currently perform writes or can perform writes:

- activation pointer store: table creation;
- target-pair resolver: registry table creation;
- audit sink: table/trigger creation and legacy backfill;
- archive provider: table/trigger creation;
- attempt ledger: attempts table/index creation;
- prepared-anchor store: prepared-anchor table creation.

Preferred design preserves current synchronous constructors but requires an injected coordinator and wraps all constructor DDL/backfill in runSynchronousParticipant("<adapter>.bootstrap", ...).

- The coordinator must already have completed its own schema bootstrap before any protected adapter is constructed.
- A missing coordinator, invalid context, non-OPEN mode or failed lease claim throws before touching the adapter database.
- When constructors execute inside a top-level recovery operation, bootstrap reuses that outer operation capability.
- A standalone constructor obtains a short synchronous bootstrap lease; it must not keep an open coordinator DB transaction during DDL.
- The audit sink's legacy chain backfill is inside the same bootstrap participant scope; a partially existing chain must retain current fail-closed behavior and never be silently repaired.
- Candidate-pair factory construction passes the same coordinator to both stores. It must not construct an unguarded temporary adapter first and add the coordinator later.

Alternative async open() factories may be considered if synchronous scope propagation proves unreliable, but the implementation must choose one repository-wide contract. Do not allow both guarded and legacy unguarded constructors to remain publicly available.

## 6. Diagnostic API migration

Replace the boolean-only option:

    captureAdmissionFrozen: true

with a runtime-validated freeze capability supplied by the coordinator's owner path.

The diagnostic must:

- reject a missing, forged, wrong-coordinator, stale-epoch, released or non-FROZEN capability;
- verify the coordinator still reports the exact owner/freeze ID/epoch during copy, verification and final source-manifest recheck;
- keep the freeze owner responsible for release only after the diagnostic report has been finalized and its receipt committed;
- never release/reopen by itself in an unconditional finally;
- preserve source-copy manifest rechecks as defense in depth, not as the primary quiescence proof.

The operator-facing flow is the coordinator's explicit maintenance operation. Do not make a public API that accepts a plain boolean or a caller-selected participant list.

## 7. Composition root and dependency-injection rules

Current documentation says no production composition root, route, scheduler or service is registered. The implementation therefore must not invent an enabled service while adding the coordinator.

When a future explicitly approved composition is created, it must:

1. resolve one canonical local coordinator DB path from validated configuration;
2. initialize the coordinator schema and manifest before creating protected adapters;
3. create exactly one coordinator service instance per host installation and inject it into every protected adapter, factory, orchestrator, Worker and XOSOMB executor;
4. pass that same coordinator instance into candidate adapters on every recovery allocation;
5. reject an adapter graph whose components carry different coordinator identity or incompatible manifest digests;
6. keep tests and local synthetic compositions isolated in temporary directories with fresh coordinator DBs;
7. not register a route, scheduler, live capture endpoint, cloud resource, external transfer or production worker as a side effect of this milestone.

A process that can mutate a protected file but cannot reach the configured coordinator path is an unsupported participant and invalidates the freeze guarantee. The application must fail closed rather than silently fall back to direct SQLite writes.

## 8. Migration sequence

Implement in separate reviewed slices, preserving main-only user direction:

1. **Coordinator core (separate .32 implementation):** schema bootstrap, code-defined participant manifest, durable lease claim/release, AsyncLocalStorage scope, synchronous bootstrap scope, freeze state machine, capability validation, stale-lease report.
2. **Foundation adapters:** require coordinator injection and guard attempt ledger, prepared-anchor, activation, registry, audit, archive, object store constructors and direct mutation methods.
3. **Logical multi-store operations:** wrap Worker capture, runtime capture, XOSOMB execute, checkpoint drain, restore helper, recovery orchestrator, anchor advancement and target-pair factory so nested calls reuse one lease.
4. **Diagnostic cutover:** replace captureAdmissionFrozen boolean with validated capability; validate it throughout the entire diagnostic; keep manifest hashes as secondary defense.
5. **Synthetic adversarial tests and callsite audit:** prove no unguarded mutator or legacy constructor remains; do not enable live operations.
6. **Machine 2 verification:** focused tests, full feature folder, TypeScript project check and npm ls vitest.

Do not begin with broad mechanical wrappers around only SQL run() calls. The lease boundary must correspond to complete logical operations, especially across asynchronous and multi-store flows.

## 9. Required test matrix

All tests use synthetic stores, temporary local paths and isolated coordinator databases.

### Lease scope and admission
- concurrent top-level operations acquire separate lease rows while OPEN;
- nested participants reuse the same lease ID and epoch;
- direct adapter calls acquire/release their own lease;
- participant outside the operation's compiled allowlist is rejected;
- different coordinator instance, stale epoch, released context and detached async task are rejected;
- concurrent claim vs FREEZING transition is linearizable across two child processes;
- a pre-freeze operation can finish nested mutations; no post-freeze operation can start.

### Adapter coverage
- all adapter constructors fail before DB DDL when no bootstrap scope/coordinator is supplied;
- each constructor's DDL and audit legacy backfill occur under bootstrap scope;
- all ledger mutations, audit append/outbox/restore, archive append/restore, activation CAS, registry registration, prepared-anchor persist/clear and object publication require their participant;
- all reads and diagnostic temp-copy opens remain read-only;
- direct Worker.capture and direct XOSOMB.execute obtain leases before transport/object/DB side effects.

### Whole-operation boundaries
- freeze waits across a full Worker capture, not only until audit append returns;
- freeze waits across XOSOMB adapter → object publication → ledger → audit completion;
- freeze waits through checkpoint outbox → archive publish → verification → acknowledgement;
- freeze waits across both DB files during recovery restore and through registry → activation CAS → read-back;
- freeze waits through external anchor provider CAS/read-back and prepared-anchor reconciliation;
- candidate factory construction/schema bootstrap is included in the outer recovery lease.

### Failure and recovery
- drain timeout leaves mode FREEZING, starts no diagnostic and rejects new admissions;
- owner crash before FROZEN and after FROZEN leaves stale state and restart fails closed;
- normal release writes a receipt before OPEN is visible;
- diagnostic failure or release failure cannot silently reopen;
- explicit stale-owner reconciliation records evidence and decision; no TTL-based auto-delete;
- source-manifest mutation tests continue to fail closed.

### Regression and source audit
- complete feature-folder tests and worker TypeScript project pass;
- existing recovery, checkpoint, idempotency and process-crash tests remain unchanged in meaning;
- static inventory/source review proves every exported mutator and every constructor DDL path has coordinator coverage;
- no production composition, endpoint, scheduler, live source, cloud dependency or activation is introduced.

## 10. Open review points before implementation

- Confirm AsyncLocalStorage behavior in the repository's actual Node test/runtime and any worker-thread usage. Worker threads/processes must independently claim durable rows.
- Decide whether all current sync constructors can safely perform synchronous lease claim/release; if not, migrate all protected adapter creation to async open() factories in one consistent change.
- Verify that every external publisher/provider invocation stays inside the logical operation scope and cannot spawn unawaited writes.
- Confirm all code paths that touch the four diagnostic DBs plus attempt, prepared-anchor and object stores are enumerated.
- Confirm one canonical local NTFS path/ACL and one coordinator identity are supplied by any future composition root.
- Review stale-lease operator reconciliation before the first implementation of a real freeze.

## 11. Safety boundary

This document is a design proposal only. No implementation, live freeze, process stop, file copy, DB initialization, scheduler, endpoint, live source request, external anchor write, cloud resource or production activation is performed or authorized.

**Disposition:** .31b defines how the selected .31a lease model should guard direct adapters and entire multi-store operations. The next coding slice must be separately named and reviewed after the open points above are resolved. Production remains **BLOCKED**.
