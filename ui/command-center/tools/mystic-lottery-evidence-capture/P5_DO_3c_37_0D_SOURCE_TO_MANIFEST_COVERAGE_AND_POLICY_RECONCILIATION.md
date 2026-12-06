# P5.DO.3c.37.0-D — Source-to-Manifest Coverage & Policy Reconciliation

**Status: SOURCE MAPPING RECORDED — POLICY CONFLICT RESOLVED; COVERAGE NOT CLOSED**  
**Baseline main:** `795608217b4174101068d4554fad9361a9810cff`  
**Feature tree inventory:** 112 files; 36 non-test TypeScript source files, 39 test/process-fixture TypeScript files, 37 Markdown documents  
**Coordinator source:** `LotteryEvidenceCaptureQuiescenceCoordinator.ts`, blob `1976b7041e580d5a2650be114c149a29a53d7fa1`  
**Participant manifest:** `LotteryEvidenceCaptureQuiescenceParticipants.ts`, blob `b0f0ca16be84070803fbcfabf2391ccd7ec1f000`  
**Runtime changes:** none  
**Tests/CI:** not run by this source audit  
**Production:** **BLOCKED**

## 1. Purpose and result

This record reconciles the 29 code-owned participant IDs and eight operation policies with the feature's concrete source entry points. It incorporates:
- the approved XOSOMB nested-only adapter decision (.37.0-A);
- the concrete archive restore mapping and directory sweep (.37.0-B);
- the approved recovery-drill operation scope (.37.0-C).

Every participant ID in the current manifest has a source-level target. Every identified protected writer/bootstrap entry point is assigned to a participant and/or complete operation boundary. This is a **design mapping only**: current source still does not import/invoke the coordinator in these protected writers. A participant appearing in the manifest is not evidence that its callsite is guarded.

The coverage is **not closed** because of an operation-policy compatibility conflict, remaining public helper/surface decisions, the missing production composition root and lack of an implementation-backed mechanical coverage test.

## 2. Current participant-to-source mapping

| Participant ID | Source entry point / protected effect | Owning operation or bootstrap boundary | Mapping status |
|---|---|---|---|
| `capture.worker.runtime` | `LotteryEvidenceCaptureWorkerRuntime.capture()` holds one generation lease while delegating to Worker | `lottery-worker.runtime-capture` | Identified; not enforced |
| `capture.worker.direct` | `LotteryEvidenceCaptureWorker.capture()` | `lottery-worker.capture` | Identified; not enforced |
| `capture.xosomb.direct` | `XosombCaptureExecutionWorker.execute()` | `xosomb.capture` | Identified; not enforced |
| `attempt.bootstrap` | `SqliteLotteryEvidenceCaptureAttemptLedger` constructor: SQLite DDL/index setup | synchronous `attempt.bootstrap` | Identified; not enforced |
| `attempt.reserve` | Attempt ledger `reserve()` | capture/XOSOMB operation or direct participant lease | Identified; not enforced |
| `attempt.renew` | Attempt ledger `renewLease()` | capture/XOSOMB operation or direct participant lease | Identified; not enforced |
| `attempt.mark-stored` | Attempt ledger `markStored()` | capture/XOSOMB operation or direct participant lease | Identified; not enforced |
| `attempt.mark-audited` | Attempt ledger `markAudited()` | capture/XOSOMB operation or direct participant lease | Identified; not enforced |
| `audit.bootstrap` | `SqliteLotteryEvidenceCaptureAuditSink` constructor: tables/triggers and conditional legacy chain backfill | synchronous `audit.bootstrap` | Identified; not enforced |
| `audit.append` | Audit sink `append()`: event, chain row and optional checkpoint-outbox transaction | capture/XOSOMB operation or direct participant lease | Identified; not enforced |
| `audit.outbox.prepare` | Audit sink `prepareCheckpointBatch()` | nested `checkpoint.recovery` or capture operation | Identified; not enforced |
| `audit.outbox.acknowledge` | Audit sink `markCheckpointBatchArchivedVerified()` | nested `checkpoint.recovery` or capture operation | Identified; not enforced |
| `audit.restore` | Audit sink `restoreRecoverySnapshotParts()` | `recovery.restore` | Identified; not enforced |
| `archive.bootstrap` | Archive provider constructor: SQLite archive table and append-only triggers | synchronous `archive.bootstrap` | Identified; not enforced |
| `archive.append` | Archive provider `append()`; low-level `appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry()`; checkpoint archive coordinator append | `checkpoint.recovery` or direct `archive.append` | Identified; not enforced |
| `archive.restore` | Archive provider `restoreCanonicalEntries()`; full replay/read-back/chain verification | `recovery.restore` | Identified; not enforced |
| `activation.bootstrap` | `SqliteLotteryEvidenceCaptureRecoveryActivationStore` constructor: live-pointer schema | synchronous `activation.bootstrap` | Identified; not enforced |
| `activation.cas` | Activation store `compareAndSwap()`; entire `promoteLotteryEvidenceCaptureRecoveryCandidate()` consistency/CAS/read-back boundary | `recovery.orchestrator`, or direct `activation.cas` for exported promotion helper | Identified; not enforced |
| `registry.bootstrap` | `LotteryEvidenceCaptureRecoveryTargetPairResolver` constructor: provider root and registry schema | synchronous `registry.bootstrap` | Identified; not enforced |
| `registry.register` | Resolver `register()` | `recovery.orchestrator` or direct participant lease | Identified; not enforced |
| `recovery.factory` | `LotteryEvidenceCaptureRecoveryTargetPairFactory.create()`: candidate directory and pair allocation | `recovery.factory`, nested audit/archive bootstrap | Identified; not enforced |
| `recovery.restore` | `restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()`; approved `runLotteryEvidenceCaptureRecoveryDrill()` | `recovery.restore` | Identified; nested-policy mismatch described in §4 |
| `recovery.orchestrator` | `LotteryEvidenceCaptureRecoveryOrchestrator.recover()`: validation, candidate allocation, restore, registry, promotion, fresh resolution | `recovery.orchestrator` over the whole workflow | Identified; not enforced |
| `anchor.prepared.bootstrap` | `SqliteLotteryEvidenceCapturePreparedAnchorStore` constructor | synchronous `anchor.prepared.bootstrap` | Identified; not enforced |
| `anchor.prepared.persist` | Prepared-anchor store `persistPrepared()` | `anchor.advance` or direct participant lease | Identified; not enforced |
| `anchor.prepared.clear` | Prepared-anchor store `clearPrepared()` | `anchor.advance` or direct participant lease | Identified; not enforced |
| `anchor.advance` | `advanceLotteryEvidenceCaptureIndependentRecoveryAnchor()`: local audit/archive validation, prepared journal, provider CAS, exact read-back, signature check and clear | `anchor.advance`; nested in Worker capture operations | Identified; not enforced |
| `anchor.provider.cas` | Injected anchor provider `compareAndAppend()` boundary | nested under `anchor.advance` | Interface/call boundary identified; no production provider adapter found |
| `object.publish` | Filesystem immutable store `putIfAbsent()`; XOSOMB adapter's injected store `putIfAbsent()` | Worker/XOSOMB operation; XOSOMB adapter is nested-only under `xosomb.capture` | Identified; not enforced |

## 3. Current operation-policy coverage

| Operation kind | Source-level owner | Current requested participant set | Reconciliation |
|---|---|---|---|
| `lottery-worker.capture` | Worker.capture() | direct Worker, attempt lifecycle, object publish, audit append, outbox prepare/ack, archive append, anchor advance/prepared/provider CAS | Covers the identified Worker flow |
| `lottery-worker.runtime-capture` | WorkerRuntime.capture() delegating to Worker | runtime + Worker capture set | Covers runtime delegation and nested Worker operation |
| `xosomb.capture` | XosombCaptureExecutionWorker.execute() | XOSOMB direct, attempt lifecycle, object publish, audit append | Covers approved nested-only adapter model |
| `checkpoint.recovery` | Worker.recoverPendingCheckpointArchives() and archive checkpoint helper | outbox prepare, archive append, outbox acknowledge | Covers the complete checkpoint archive recovery flow |
| `recovery.factory` | RecoveryTargetPairFactory.create() | factory + audit/archive bootstrap | Covers candidate creation and nested store bootstrap |
| `recovery.restore` | restore helper and recovery drill | recovery restore + audit restore + archive restore | **Resolved by approved .37.0-E Option A: add archive.append in manifest schema v3; migration is design-approved but not implemented** |
| `recovery.orchestrator` | RecoveryOrchestrator.recover() | orchestrator, factory/bootstrap, restore/audit/archive restore, registry register, activation CAS | **Does not currently include archive.append required by nested recovery restore** |
| `anchor.advance` | Independent anchor advancement helper | anchor advance + prepared persist/clear + provider CAS | Covers the complete anchor advancement sequence |

The coordinator API already supports nested operation reuse via `runOperation()`, participant nesting via `runParticipant()`, synchronous bootstrap via `runSynchronousParticipant()`, and a read-only current-operation snapshot via `getCurrentOperationSnapshot()`.

## 4. Blocking operation-policy compatibility conflict

The approved .37.0-C contract explicitly requires each archive destination append during recovery restore to enter `archive.append` while reusing the same parent operation lease.

The current operation policies are:

- `recovery.restore`: `recovery.restore`, `audit.restore`, `archive.restore`
- `recovery.orchestrator`: includes `recovery.restore`, `audit.restore`, `archive.restore`, but not `archive.append`

The existing coordinator's `runParticipant("archive.append")` checks that the current operation's participant set contains `archive.append`. Therefore a nested archive append under either operation is rejected by the coordinator. The same conflict affects:
- `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.restoreCanonicalEntries()`, because its source implementation replays using `this.append()`;
- `runLotteryEvidenceCaptureRecoveryDrill()`, because its destination publisher API calls `append()` for every restored entry.

There are two technically distinct ways to reconcile this:

**Option A — expand the two operation policies.** Add the already-existing `archive.append` participant to both `recovery.restore` and `recovery.orchestrator`. No new participant ID is needed. However, `manifestDigestForSchema()` hashes both participants and operation policies, so the manifest digest changes. This requires a preservation-safe coordinator schema/manifest compatibility design before code change: current OPEN/FREEZING/FROZEN/RECOVERY_REQUIRED state, leases, participant digest history, reconciliation receipts and takeover metadata must not be silently reset or discarded.

**Option B — use one archive.restore capability for replay writes.** Split archive append into a private core and have `restoreCanonicalEntries()` / the drill invoke that core only when the current coordinator snapshot proves the active parent operation includes `archive.restore`; public standalone `append()` continues to use `archive.append`. This avoids adding `archive.append` to the restore operation policy, but it requires a constrained restore-capable port for the generic drill destination and explicit tests proving no caller can use the bypass outside `archive.restore`.

**Option A is now explicitly approved as a design direction in .37.0-E-A.** Add the existing `archive.append` participant to both `recovery.restore` and `recovery.orchestrator`, advance participant-manifest schema v2→v3, freeze historical v1/v2 digests, and use a separate preservation-safe explicit migration. The approved migration design is not implemented; no runtime/manifest/database change is authorized by the approval record itself.

## 5. Bootstrap paths requiring synchronous participant scopes

The source sweep found constructor-time persistence beyond ordinary mutator methods:

1. `SqliteLotteryEvidenceCaptureAttemptLedger` — creates attempt table and lease index.
2. `SqliteLotteryEvidenceCaptureAuditSink` — creates audit/chain/outbox tables and triggers; it may backfill a genuinely legacy empty chain. Backfill is a write and must be inside `audit.bootstrap`.
3. `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider` — creates archive table and append-only triggers.
4. `SqliteLotteryEvidenceCaptureRecoveryActivationStore` — creates live-pointer schema.
5. `LotteryEvidenceCaptureRecoveryTargetPairResolver` — creates registry root/database/schema.
6. `SqliteLotteryEvidenceCapturePreparedAnchorStore` — creates prepared-anchor schema.

The recovery target resolver's `resolve()` also constructs fresh audit and archive adapter instances for an already registered active pair. Those constructors still execute their DDL/bootstrap paths, including audit's conditional backfill. Therefore bootstrap enforcement is needed both during candidate factory creation and during startup/current-pair re-open, even though `resolveCurrent()` itself is a read/verification path.

`LotteryEvidenceCaptureRecoveryTargetPairFactory.create()` creates the candidate directory and database pair. That entire allocation is a `recovery.factory` operation, with the two concrete adapter constructors nested under `audit.bootstrap` and `archive.bootstrap`.

The quiescence coordinator constructor initializes/migrates its own control-plane database. This is coordinator-owned control-plane bootstrap before writer admission is possible; it is not an evidence-store participant and must not recursively acquire an evidence participant lease from itself.

Worker, WorkerRuntime, XOSOMB Worker and XOSOMB Adapter constructors perform configuration/port validation but do not themselves open the protected SQLite stores or write evidence. The filesystem immutable-store constructor records configuration; `putIfAbsent()` is the protected filesystem writer.

## 6. Exported multi-step helpers and direct invocation policies

| Exported helper / public method | Source callsite(s) found | Required invocation policy |
|---|---|---|
| `LotteryEvidenceCaptureWorker.recoverPendingCheckpointArchives()` | Called at the start of Worker.capture(); also publicly callable | `checkpoint.recovery`, nested under capture operations when present |
| `archiveLotteryEvidenceCaptureAuditCheckpoint()` | Definition plus test caller found; no production composition caller found | `checkpoint.recovery` over full read/sign/append/read-back/verify |
| `appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry()` | Definition; no non-test caller found | `archive.append` for complete publisher append |
| `advanceLotteryEvidenceCaptureIndependentRecoveryAnchor()` | Called by Worker; unit tests call directly | `anchor.advance` over full multi-store sequence |
| `restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()` | Called by RecoveryOrchestrator; tests call directly | `recovery.restore` over both stores and exact read-back |
| `runLotteryEvidenceCaptureRecoveryDrill()` | Definition and tests; no production composition caller found | approved .37.0-C `recovery.restore` + full `archive.restore` lifetime, subject to §4 conflict |
| `promoteLotteryEvidenceCaptureRecoveryCandidate()` | Called by RecoveryOrchestrator; tests call directly | `activation.cas` around whole validation/CAS/read-back operation, or nested in `recovery.orchestrator` |
| `LotteryEvidenceCaptureRecoveryTargetPairResolver.register()` | Called by RecoveryOrchestrator; resolver API is public | `registry.register` |
| `LotteryEvidenceCaptureRecoveryOrchestrator.recover()` | Public top-level recovery entry | `recovery.orchestrator` across the complete workflow |
| `LotteryEvidenceCaptureRecoveryOrchestrator.resolveCurrent()` | Startup/current-pair resolution | Read/verification; adapter constructors it opens still run the bootstrap scopes in §5 |
| `LotteryEvidenceCaptureWorkerRuntime.capture()` | Public generation-leased capture entry | `lottery-worker.runtime-capture` over delegated Worker.capture |
| `XosombCaptureExecutionAdapter.execute()` | Unit/end-to-end tests instantiate and call; Worker injects adapter port | Contract A: must verify ambient `xosomb.capture` context before transport; nested `object.publish` for injected store call; standalone invocation rejected |

## 7. Read-only, pure and control-plane exclusions

These are not independent protected evidence writers:

- Audit checkpoint/Merkle, archive-chain, recovery snapshot serialization/parsing/signature-verification helpers: pure computation over supplied data.
- DNS/network-policy/HTTPS transport helpers: network activity is covered by the enclosing capture operation; no protected evidence persistence on their own.
- `LotteryEvidenceCaptureOrphanReconciler.reconcile()`: read-only ledger/object-key inventory comparison.
- `reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor()`: read/verification only; it does not advance or reset the anchor.
- `LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic`: source DBs are copied as files and opened read-only; temporary copies/report files are outside the protected source-store write set. However, its existing caller-supplied `captureAdmissionFrozen: boolean` is not proof of freeze and must be replaced by a coordinator-issued freeze capability in the later diagnostic cutover slice.
- `LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestation`: payload serialization helper.
- Quiescence coordinator's own SQLite state, lease and receipt writes: control-plane state owned by the coordinator itself, not a protected evidence participant.
- Pair close/abandon state and local handle lifecycle: not a content mutation of the evidence database; preserve the existing no-delete/no-reuse candidate semantics.
- Test-only process fixtures, test subprocesses, temporary SQLite tampering and fault-injection writes: tests only, not production writer entry points.

## 8. Production composition, imports and re-exports

The source tree and callsite search establish these facts:

- The feature-level `src/features/mystic-number-lab/index.ts` exports contracts, validation, research, selected registries and the XOSOMB request factory. It does **not** re-export the XOSOMB execution adapter.
- The contracts barrel exports XOSOMB execution types, not the adapter implementation.
- The XOSOMB execution adapter is imported by the evidence-capture tools Worker and instantiated in its unit/end-to-end tests. The user-approved nested-only contract remains the correct source policy.
- Repository search found tests and definitions for Worker/Runtime, XOSOMB Worker, recovery orchestrator, recovery drill and archive helpers, but did not identify a production service composition root, route, scheduler or launcher for this feature.
- The feature README separately states that no HTTP route, scheduler, UI action or production service wiring is registered.

This is a bounded repository/source-search finding, not proof that no external launcher, untracked composition or out-of-repository process exists. Any future composition root must be included in the implementation source-to-manifest review before it can be considered covered.

## 9. Required closure artifacts

.37.0 remains open until all of the following are complete:

1. Implement the separately approved .37.0-E Option A compatibility design only in its own explicitly approved implementation slice; until then, runtime remains fail-closed for the nested archive append.
2. Update .37.0-C wording/implementation contract to match the selected mechanism.
3. Produce a checked-in source-to-manifest matrix with exact source symbols and expected wrappers for all 29 participant IDs and all eight operations.
4. Explicitly map the active-pair re-open bootstrap path through resolver.resolve().
5. Close the exported helper direct-entry policies in §6, including whether direct invocation is a guarded participant or is deliberately forbidden.
6. Confirm every participant ID has at least one non-test source use and every protected source entry point has one approved scope.
7. Record production import/re-export/callsite results and any newly discovered external composition.
8. Create the mechanical coverage and adversarial tests specified in .37.5: missing participant, bypassed direct call, wrong parent operation, constructor/bootstrap gap, incomplete freeze drain, and exact nested lease reuse.
9. Re-review coordinator schema/manifest preservation before changing its operation policy. Preserve existing coordinator state, leases, .33 receipts and takeover data.

## 10. Disposition

- .37.0-A XOSOMB nested-only: decision approved; enforcement pending.
- .37.0-B archive restore concrete adapter: mapped to `restoreCanonicalEntries()`; broader sweep recorded.
- .37.0-C recovery drill operation scope: decision approved; Option A policy compatibility design approved in .37.0-E-A; implementation pending.
- .37.0-D source-to-manifest mapping: recorded, not closed.
- No runtime source changed.
- No schema, manifest digest, lease, receipt, archive row, audit event, immutable object or recovery candidate changed.
- No test/CI result is claimed.
- Do not start .37.1 until .37.0 is formally closed.
- Production remains **BLOCKED**.
