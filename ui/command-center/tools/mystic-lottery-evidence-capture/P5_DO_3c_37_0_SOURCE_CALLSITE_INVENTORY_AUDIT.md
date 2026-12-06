# P5.DO.3c.37.0 — Source Callsite Inventory Audit

**Status: SOURCE AUDIT RECORDED — INVENTORY NOT YET CLOSED**  
**Branch:** `main`  
**Audited main baseline:** `cce333aa58aa012eaf5f9d7e86a584aea422199a`  
**Audit scope:** source-level callsites in `ui/command-center/tools/mystic-lottery-evidence-capture` and the XOSOMB ingestion adapter  
**Design references:** .31b, .32, .36-B and .37  
**Production:** **BLOCKED**

## 1. Executive result

The source audit confirms the central .36-B finding: the .32 coordinator and participant manifest exist, but the protected Worker, runtime, XOSOMB, persistence adapters, recovery components and immutable store do not yet invoke or receive the coordinator.

The audit also identifies an additional boundary that must be resolved before declaring the inventory closed:

- `XosombCaptureExecutionWorker.execute()` is the attempt-ledger/audit orchestration entry point.
- `XosombCaptureExecutionAdapter.execute()` is a separate exported adapter entry point that performs transport and calls its injected immutable store's `putIfAbsent()`.
- The adapter source has no coordinator reference. The code-owned participant manifest has `object.publish`, but no dedicated participant for direct adapter execution.
- The implementation must decide whether this adapter is strictly an internal nested port callable only under the worker's operation scope, or whether direct invocation is a supported entry point that needs an explicit coordinator participant/operation policy. Do not silently assume either contract.

Therefore 37.0 has produced a source-grounded inventory and a concrete unresolved classification, but **37.0 is not complete**. Do not begin 37.2 adapter edits until the direct-entry contract and manifest policy are settled.

## 2. Audit method and evidence classification

The audit read the current `main` versions of the listed source files through GitHub, recorded their blob SHAs, and inspected:
- coordinator imports and calls (`runOperation`, `runParticipant`, `runSynchronousParticipant`);
- exported constructors and mutating entry points;
- constructor DDL, triggers and bootstrap/backfill writes;
- nested multi-store and external-provider operation boundaries;
- the diagnostic's freeze-authority input;
- code-owned participant IDs and operation allowlists.

Classifications:
- **SOURCE-CONFIRMED:** directly visible in the source revision listed below.
- **DESIGN-DEFINED:** intended participant/operation contract from .31b/.37, not yet enforced by source.
- **UNRESOLVED:** source reveals an entry point or boundary whose supported call contract is not yet explicit.
- **NOT ESTABLISHED:** no source evidence in this audit establishes a production composition or operational boundary.

This is a source review, not a local build/test run, host inspection or proof of all runtime call paths.

## 3. Coordinator and manifest baseline

### 3.1 Coordinator core

Source: `LotteryEvidenceCaptureQuiescenceCoordinator.ts`  
The coordinator implementation exists on `main`. Its API and synthetic behavior are described in .32. This audit does not re-validate the core's internal algorithm or rerun its tests.

### 3.2 Current code-owned participant manifest

Source: `LotteryEvidenceCaptureQuiescenceParticipants.ts`  
Blob: `b0f0ca16be84070803fbcfabf2391ccd7ec1f000`

Current participant IDs:

```text
capture.worker.runtime
capture.worker.direct
capture.xosomb.direct
attempt.bootstrap
attempt.reserve
attempt.renew
attempt.mark-stored
attempt.mark-audited
audit.bootstrap
audit.append
audit.outbox.prepare
audit.outbox.acknowledge
audit.restore
archive.bootstrap
archive.append
archive.restore
activation.bootstrap
activation.cas
registry.bootstrap
registry.register
recovery.factory
recovery.restore
recovery.orchestrator
anchor.prepared.bootstrap
anchor.prepared.persist
anchor.prepared.clear
anchor.advance
anchor.provider.cas
object.publish
```

The operation-policy map contains:
- `lottery-worker.capture`
- `lottery-worker.runtime-capture`
- `xosomb.capture`
- `checkpoint.recovery`
- `recovery.factory`
- `recovery.restore`
- `recovery.orchestrator`
- `anchor.advance`

The manifest is code-owned, but its presence does not demonstrate source coverage. The adapter findings below confirm that the current production-facing source files inspected do not reference the coordinator.

## 4. Source-confirmed writer and bootstrap inventory

### 4.1 Capture Worker

Source: `LotteryEvidenceCaptureWorker.ts`  
Blob: `f81c0016b9024dd7191ed501bd2922fc86ac8195`

Observed:
- Constructor at line 188.
- `capture()` at line 481.
- Worker owns the end-to-end capture sequence, including attempt lifecycle, transport, immutable publication, audit and optional checkpoint/anchor work.
- No coordinator import, coordinator dependency, `runOperation()` or participant wrapper appears in the file.

Design mapping:
- `capture.worker.direct` under `lottery-worker.capture`.
- Nested ledger, object, audit, checkpoint and anchor participants reuse that operation lease.

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**.

### 4.2 Worker runtime

Source: `LotteryEvidenceCaptureWorkerRuntime.ts`  
Blob: `ed2d5930bf5db70dd62a1f9566e2c84680f07295`

Observed:
- Constructor at line 316.
- `capture()` at line 510.
- Runtime has its own generation/admission lifecycle, but no coordinator import or coordinator scope call.

Design mapping:
- `capture.worker.runtime` under `lottery-worker.runtime-capture`.
- Runtime admission and generation pinning must be inside the durable operation boundary, not after an uncoordinated gap.

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**.

### 4.3 XOSOMB execution Worker

Source: `XosombCaptureExecutionWorker.ts`  
Blob: `d963c16802903eddd94dbc77216111814f4917cc`

Observed:
- Constructor at line 78.
- `execute()` at line 118.
- Worker reads/reserves/renews the attempt ledger, calls the adapter, stores the result and appends audit evidence.
- No coordinator dependency or operation wrapper appears in the file.

Design mapping:
- `capture.xosomb.direct` under `xosomb.capture`.
- Ledger, object publication and audit participants must reuse the one outer XOSOMB lease.

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**.

### 4.4 Attempt ledger

Source: `SqliteLotteryEvidenceCaptureAttemptLedger.ts`  
Blob: `2c22cd76e8e15f1c3b3c4bab52d44571e7fe1a47`

Observed:
- Constructor at line 67 creates the attempts table and indexes.
- Mutators: `reserve()` line 128, `renewLease()` line 177, `markStored()` line 206 and `markAudited()` line 256.
- No coordinator dependency or participant wrapper appears in the file.

Design mapping:
- `attempt.bootstrap`
- `attempt.reserve`
- `attempt.renew`
- `attempt.mark-stored`
- `attempt.mark-audited`

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**. Constructor DDL and each direct mutator are separate admission boundaries.

### 4.5 Audit sink

Source: `SqliteLotteryEvidenceCaptureAuditSink.ts`  
Blob: `46ac39beeaf6f83caaf243eaa3cb569aea43ea69`

Observed:
- Constructor at line 140 creates audit event, chain and checkpoint-outbox tables and immutability/transition triggers.
- Constructor includes legacy chain/bootstrap work; the constructor path contains database writes beyond simple object initialization.
- `append()` line 285.
- `prepareCheckpointBatch()` line 404.
- `markCheckpointBatchArchivedVerified()` line 452.
- Recovery snapshot restore writes audit events, chain and outbox rows in the restore path (around lines 804–828).
- No coordinator dependency or participant wrapper appears in the file.

Design mapping:
- `audit.bootstrap`
- `audit.append`
- `audit.outbox.prepare`
- `audit.outbox.acknowledge`
- `audit.restore`

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**. Preserve the existing fail-closed legacy-chain behavior; do not turn bootstrap into an automatic repair path.

### 4.6 Checkpoint archive provider

Source: `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.ts`  
Blob: `17dc97b9499c626cd64b7dae92f61080a2d6268f`

Observed:
- Constructor at line 36 creates archive schema and immutability triggers.
- `append()` at line 84 writes archive entries.
- No coordinator dependency or participant wrapper appears in the file.

Design mapping:
- `archive.bootstrap`
- `archive.append`

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**.

The `archive.restore` participant also needs to be mapped to the concrete archive restore implementation used by `LotteryEvidenceCaptureSqliteRecovery.ts`; do not assume it is this append-only provider without checking the exact adapter passed to the restore helper.

### 4.7 Recovery activation store

Source: `SqliteLotteryEvidenceCaptureRecoveryActivationStore.ts`  
Blob: `42da23ce75b3a54dbcdf32d4d1b1a33dcf5ec710`

Observed:
- Constructor at line 27 creates the activation pointer table.
- `compareAndSwap()` at line 77 performs the durable pointer mutation.
- No coordinator dependency or participant wrapper appears in the file.

Design mapping:
- `activation.bootstrap`
- `activation.cas`

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**.

### 4.8 Recovery target-pair resolver / registry

Source: `LotteryEvidenceCaptureRecoveryTargetPairResolver.ts`  
Blob: `d0a7580b9d57a59e29d3ad668a2da8998f6223bc`

Observed:
- Constructor at line 136 creates the registry table.
- Registration writes the pair identity at approximately line 288.
- No coordinator dependency or participant wrapper appears in the file.

Design mapping:
- `registry.bootstrap`
- `registry.register`

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**. `resolve()` is read/verification behavior, but constructor schema initialization and registration remain guarded.

### 4.9 Recovery target-pair factory

Source: `LotteryEvidenceCaptureRecoveryTargetPairFactory.ts`  
Blob: `b6e31262b08191daed124282e99d6fc2ee39ca28`

Observed:
- Constructor at line 65.
- `create()` at line 83.
- No coordinator dependency or participant wrapper appears in the file.

Design mapping:
- `recovery.factory`.
- When called by the recovery orchestrator, factory work and candidate adapter bootstrap must reuse the outer `recovery.orchestrator` lease.
- A direct factory call must have a separately defined guarded behavior.

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**.

### 4.10 Prepared-anchor store

Source: `SqliteLotteryEvidenceCapturePreparedAnchorStore.ts`  
Blob: `8c1e0093084107e01101c4effe67efefef217015`

Observed:
- Constructor at line 26 creates the prepared-anchor table.
- `persistPrepared()` at line 60.
- `clearPrepared()` at line 96.
- No coordinator dependency or participant wrapper appears in the file.

Design mapping:
- `anchor.prepared.bootstrap`
- `anchor.prepared.persist`
- `anchor.prepared.clear`

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**.

### 4.11 Independent anchor advancement

Source: `LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancement.ts`  
Blob: `04d2cb39a08c40758112e897c58fa3d5cb456e6b`

Observed:
- The exported `advanceLotteryEvidenceCaptureIndependentRecoveryAnchor()` coordinates local audit/archive/outbox verification, prepared state, provider read/CAS, provider read-back, signature verification and prepared-state clearing.
- No coordinator dependency or operation scope appears in the file.

Design mapping:
- One `anchor.advance` logical operation spanning the complete async flow.
- Nested prepared-store and provider mutation participants reuse that operation lease.

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**. The lease must remain held while the external provider call and exact read-back are in flight.

### 4.12 SQLite recovery restore

Source: `LotteryEvidenceCaptureSqliteRecovery.ts`  
Blob: `e446d32a1953c8636c8e28e9456bed1715f09fec`

Observed:
- Export helper reads audit/outbox and archive state.
- `restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()` preflights both targets, restores audit and archive sequentially, performs exact-byte read-back and re-verifies trust.
- No coordinator dependency or operation scope appears in the file.

Design mapping:
- `recovery.restore` across the entire restore and read-back.
- Nested audit/archive restore participants reuse the same lease.
- On failure, retain the existing contract that both candidate databases are disposable and must not be activated or reused; do not add automatic deletion.

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**.

### 4.13 Recovery orchestrator

Source: `LotteryEvidenceCaptureRecoveryOrchestrator.ts`  
Blob: `ed51059223f079f979d698441f1c075d301a2cb2`

Observed:
- Constructor at line 272.
- `recover()` at line 283.
- `resolveCurrent()` at line 587.
- The recovery flow allocates/restores a candidate, registers the pair, promotes activation and verifies the selected pair.
- No coordinator dependency or operation scope appears in the file.

Design mapping:
- `recovery.orchestrator` held across preflight, factory creation, candidate bootstrap, restore, registration, activation CAS and final read-back.
- `resolveCurrent()` remains read/verification behavior; it must not be misclassified as a mutation merely because it opens a store.

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**.

### 4.14 Filesystem immutable object store

Source: `FileSystemLotteryEvidenceCaptureImmutableStore.ts`  
Blob: `b4e143fa68b6e28da3cfc82de9d12fd1a21967c3`

Observed:
- Constructor at line 36 initializes/validates the root path.
- `putIfAbsent()` at line 58 performs immutable publication.
- No coordinator dependency or participant wrapper appears in the file.

Design mapping:
- `object.publish`.
- The lease must cover the complete publication/durability sequence, not only the final path operation.
- Read-only inventory and integrity verification remain read-only.

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**.

## 5. Additional XOSOMB direct-entry boundary

### 5.1 Worker orchestration entry

Source: `XosombCaptureExecutionWorker.ts` (see §4.3).

The Worker provides the durable attempt and audit lifecycle and is already represented by `capture.xosomb.direct`.

### 5.2 Execution adapter entry

Source: `src/features/mystic-number-lab/ingestion/xosomb/XosombCaptureExecutionAdapter.ts`  
Blob: `e354fb1756a27d884ad27be633e22f4fc34e0702`

Observed:
- Public class constructor and public `execute()`.
- Performs transport and validation.
- Calls the injected immutable store's `putIfAbsent()`.
- No coordinator dependency or participant wrapper appears in the adapter source.
- Its own source comment describes durable attempt leasing, retry/recovery orchestration and audit delivery as outside this adapter.

### 5.3 Required decision before inventory closure

The implementation owner must explicitly select and test one of these contracts:

**Contract A — nested-only adapter**
- Adapter is an internal execution port and may only be invoked inside the XOSOMB Worker operation scope.
- The construction/composition boundary must prevent or reject standalone use outside the parent scope.
- The adapter's object publication must still enter `object.publish` and reuse the parent lease.
- Tests prove direct invocation without the parent context fails before transport and before object publication.

**Contract B — supported direct adapter entry**
- Adapter direct invocation is a supported execution path.
- Add a code-owned participant and operation policy (or another reviewed policy arrangement) for the adapter's full transport-to-publication lifetime.
- Ensure it cannot perform an object write without the corresponding guarded `object.publish` participant.
- Tests prove direct invocation claims one lease before transport and retains it through publication.

Do not silently add an arbitrary caller-selected participant list. Any manifest change must be code-owned, versioned and tested against the existing digest/migration rules.

**Current classification: UNRESOLVED.** The audit does not choose between A and B because that is an API/product contract decision, not something source inspection alone can infer.

## 6. Diagnostic authority gap

Source: `LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.ts`  
Blob: `235dd48abac9af9a2e62b1553555764b34cf60eb`

Observed:
- Options still include `captureAdmissionFrozen: boolean`.
- The report echoes that boolean.
- The diagnostic source does not import the coordinator or validate a coordinator-issued freeze capability.
- The boolean comment states an operator precondition; it is not a runtime proof of the coordinator's owner, freeze ID, epoch, mode or active-lease count.

Required mapping:
- Migrate to the exact coordinator-owned capability specified in .31b/.37.
- Validate it before and throughout the diagnostic and before final source-manifest completion.
- Diagnostic must not release the freeze or reopen admission.

Disposition: **DESIGN-DEFINED, NOT IMPLEMENTED**.

## 7. Participant-to-source reconciliation

| Participant / boundary | Source owner | Source status |
|---|---|---|
| capture.worker.direct | Worker.capture | Missing coordinator scope |
| capture.worker.runtime | WorkerRuntime.capture | Missing coordinator scope |
| capture.xosomb.direct | XOSOMB Worker.execute | Missing coordinator scope |
| attempt.bootstrap | AttemptLedger constructor | DDL unguarded |
| attempt.reserve | AttemptLedger.reserve | Mutator unguarded |
| attempt.renew | AttemptLedger.renewLease | Mutator unguarded |
| attempt.mark-stored | AttemptLedger.markStored | Mutator unguarded |
| attempt.mark-audited | AttemptLedger.markAudited | Mutator unguarded |
| audit.bootstrap | AuditSink constructor | DDL/triggers/backfill unguarded |
| audit.append | AuditSink.append | Mutator unguarded |
| audit.outbox.prepare | AuditSink.prepareCheckpointBatch | Mutator unguarded |
| audit.outbox.acknowledge | AuditSink.markCheckpointBatchArchivedVerified | Mutator unguarded |
| audit.restore | AuditSink.restoreRecoverySnapshotParts | Restore mutator unguarded |
| archive.bootstrap | ArchiveProvider constructor | DDL/triggers unguarded |
| archive.append | ArchiveProvider.append | Mutator unguarded |
| archive.restore | Concrete archive restore adapter | Exact source mapping still to be confirmed |
| activation.bootstrap | ActivationStore constructor | DDL unguarded |
| activation.cas | ActivationStore.compareAndSwap | Mutator unguarded |
| registry.bootstrap | TargetPairResolver constructor | DDL unguarded |
| registry.register | TargetPairResolver.register | Mutator unguarded |
| recovery.factory | TargetPairFactory.create | Factory unguarded |
| recovery.restore | SQLite recovery restore helper | Whole operation unguarded |
| recovery.orchestrator | RecoveryOrchestrator.recover | Whole operation unguarded |
| anchor.prepared.bootstrap | PreparedAnchorStore constructor | DDL unguarded |
| anchor.prepared.persist | PreparedAnchorStore.persistPrepared | Mutator unguarded |
| anchor.prepared.clear | PreparedAnchorStore.clearPrepared | Mutator unguarded |
| anchor.advance | Independent anchor advancement helper | Whole operation unguarded |
| anchor.provider.cas | External anchor provider mutation | Nested participant not enforced at source boundary |
| object.publish | Filesystem immutable store.putIfAbsent | Publication unguarded |
| XOSOMB adapter direct entry | XosombCaptureExecutionAdapter.execute | **Unresolved; no dedicated manifest participant** |

This table is an audit map, not proof that the participant policy already covers each source symbol. Every row currently requiring integration remains a future code change.

## 8. Source files and blob identities reviewed

| Source | Blob SHA |
|---|---|
| `LotteryEvidenceCaptureQuiescenceParticipants.ts` | `b0f0ca16be84070803fbcfabf2391ccd7ec1f000` |
| `LotteryEvidenceCaptureWorker.ts` | `f81c0016b9024dd7191ed501bd2922fc86ac8195` |
| `LotteryEvidenceCaptureWorkerRuntime.ts` | `ed2d5930bf5db70dd62a1f9566e2c84680f07295` |
| `XosombCaptureExecutionWorker.ts` | `d963c16802903eddd94dbc77216111814f4917cc` |
| `SqliteLotteryEvidenceCaptureAttemptLedger.ts` | `2c22cd76e8e15f1c3b3c4bab52d44571e7fe1a47` |
| `SqliteLotteryEvidenceCaptureAuditSink.ts` | `46ac39beeaf6f83caaf243eaa3cb569aea43ea69` |
| `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.ts` | `17dc97b9499c626cd64b7dae92f61080a2d6268f` |
| `SqliteLotteryEvidenceCaptureRecoveryActivationStore.ts` | `42da23ce75b3a54dbcdf32d4d1b1a33dcf5ec710` |
| `LotteryEvidenceCaptureRecoveryTargetPairResolver.ts` | `d0a7580b9d57a59e29d3ad668a2da8998f6223bc` |
| `LotteryEvidenceCaptureRecoveryTargetPairFactory.ts` | `b6e31262b08191daed124282e99d6fc2ee39ca28` |
| `SqliteLotteryEvidenceCapturePreparedAnchorStore.ts` | `8c1e0093084107e01101c4effe67efefef217015` |
| `LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancement.ts` | `04d2cb39a08c40758112e897c58fa3d5cb456e6b` |
| `LotteryEvidenceCaptureSqliteRecovery.ts` | `e446d32a1953c8636c8e28e9456bed1715f09fec` |
| `LotteryEvidenceCaptureRecoveryOrchestrator.ts` | `ed51059223f079f979d698441f1c075d301a2cb2` |
| `FileSystemLotteryEvidenceCaptureImmutableStore.ts` | `b4e143fa68b6e28da3cfc82de9d12fd1a21967c3` |
| `LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.ts` | `235dd48abac9af9a2e62b1553555764b34cf60eb` |
| `src/features/mystic-number-lab/ingestion/xosomb/XosombCaptureExecutionAdapter.ts` | `e354fb1756a27d884ad27be633e22f4fc34e0702` |

## 9. 37.0 exit criteria

37.0 may be closed only after all of the following are resolved:

1. Decide and document whether `XosombCaptureExecutionAdapter.execute()` is nested-only or a supported direct entry; update the code-owned manifest/operation policy accordingly.
2. Confirm the exact concrete archive restore adapter and map `archive.restore` to its source method.
3. Review all public exported mutators and constructors in the full feature directory, including helper stores not named in the initial .36-B shortlist, for unclassified writes.
4. Trace all production-facing composition/call sites and re-exports for Worker, XOSOMB adapter, factories and recovery components; distinguish test-only fixtures from supported runtime entry points.
5. Confirm each participant is reachable from at least one source entry point and each protected source entry point is covered by an operation or direct-participant policy.
6. Generate a checked source-to-manifest map suitable for a regression test in 37.5.
7. Keep all current leases, receipts, evidence, databases and recovery candidates unchanged.

Until then, classify 37.0 as **AUDIT RECORDED / NOT CLOSED**.

## 10. Next controlled step

The next step is a narrow contract decision and remaining source sweep, not adapter implementation:

- resolve XOSOMB adapter nested-only versus direct-entry semantics;
- identify the exact archive restore adapter;
- finish the full-directory public-mutator/constructor sweep;
- then amend the participant manifest proposal and close 37.0.

After 37.0 is closed, proceed to **37.1 — Canonical coordinator bootstrap and dependency contract**. Do not start 37.2 before 37.1 has been implemented and verified on the exact `main` SHA.

No runtime code, schema, production data, Windows service, Job Object or ACL was changed by this audit. No tests or CI are claimed by this document.

**Disposition:** source-level evidence confirms broad coordinator integration gaps and one additional XOSOMB direct-entry contract question. Inventory closure remains pending. Production remains **BLOCKED**.
