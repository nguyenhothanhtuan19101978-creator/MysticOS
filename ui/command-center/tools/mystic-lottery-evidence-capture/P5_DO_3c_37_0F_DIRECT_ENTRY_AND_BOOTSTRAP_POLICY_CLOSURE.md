# P5.DO.3c.37.0-F — Direct-Entry & Bootstrap Policy Closure

**Status: DIRECT-ENTRY POLICY MAPPING RECORDED — SOURCE AUDIT STILL OPEN**  
**Baseline:** .37.0-E-A Option A approval; .37.0-D source-to-manifest reconciliation  
**Runtime changes:** none  
**Tests/CI:** not run  
**Production:** **BLOCKED**

## 1. Purpose

This addendum closes the remaining design-level ambiguity over how exported multi-step helpers, direct adapter calls and constructor/bootstrap paths enter the coordinator. It does not claim that the source currently enforces these scopes.

## 2. Direct-entry policy

| Public entry point | Direct-call policy | Nested policy |
|---|---|---|
| `LotteryEvidenceCaptureWorker.capture()` | Top-level `lottery-worker.capture` | Reuses its one operation lease across attempt, object, audit, checkpoint and anchor work |
| `LotteryEvidenceCaptureWorkerRuntime.capture()` | Top-level `lottery-worker.runtime-capture` | Delegates Worker capture under same operation lease |
| `LotteryEvidenceCaptureWorker.recoverPendingCheckpointArchives()` | Top-level `checkpoint.recovery` when called directly | Reuses ambient Worker capture operation when nested |
| `XosombCaptureExecutionWorker.execute()` | Top-level `xosomb.capture` | Owns adapter execution and nested `object.publish` |
| `XosombCaptureExecutionAdapter.execute()` | **Forbidden as standalone entry**; reject before transport | Requires ambient `xosomb.capture`; nested `object.publish` reuses parent lease |
| Attempt ledger direct mutators | Direct one-participant leases: `attempt.reserve`, `attempt.renew`, `attempt.mark-stored`, `attempt.mark-audited` | Reuse a compatible parent capture/XOSOMB operation |
| Audit sink direct mutators | Direct one-participant leases: `audit.append`, `audit.outbox.prepare`, `audit.outbox.acknowledge`, `audit.restore` | Reuse the owning capture/checkpoint/recovery operation |
| Archive provider `append()` | Direct `archive.append` participant | Reuse capture/checkpoint/recovery parent when policy allows |
| Archive provider `restoreCanonicalEntries()` | Direct top-level `recovery.restore` with nested `archive.restore` | Replay, append, read-back and chain verification remain in the same operation lease |
| `archiveLotteryEvidenceCaptureAuditCheckpoint()` | Top-level `checkpoint.recovery` | Nested `archive.append` for publisher write |
| `appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry()` | Direct `archive.append` participant | Reuses ambient checkpoint/recovery operation when permitted |
| `runLotteryEvidenceCaptureRecoveryDrill()` | Top-level `recovery.restore`; standalone invocation without coordinator admission fails before destination write | Full `archive.restore` and nested `archive.append`, read-back and final chain verification use one lease |
| `restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()` | Top-level `recovery.restore` | Nested `audit.restore` and `archive.restore`; archive replay append uses approved manifest-v3 policy |
| `advanceLotteryEvidenceCaptureIndependentRecoveryAnchor()` | Top-level `anchor.advance` | Prepared-anchor writes and provider CAS/read-back stay inside one lease |
| `promoteLotteryEvidenceCaptureRecoveryCandidate()` | Direct `activation.cas` participant | Reuses ambient `recovery.orchestrator` operation when nested |
| Recovery target-pair resolver `register()` | Direct `registry.register` participant | Reuses ambient `recovery.orchestrator` operation |
| `LotteryEvidenceCaptureRecoveryOrchestrator.recover()` | Top-level `recovery.orchestrator` | Owns factory/bootstrap, restore, registry, activation and final resolution |
| `LotteryEvidenceCaptureRecoveryOrchestrator.resolveCurrent()` | Read/verification only; no independent writer lease | Any concrete adapter constructor it opens must still enter synchronous bootstrap participant |
| `LotteryEvidenceCaptureRecoveryTargetPairFactory.create()` | Top-level `recovery.factory` | Candidate allocation and nested audit/archive bootstraps share the operation |
| SQLite adapter constructors | Synchronous bootstrap participants before DDL/triggers/backfill | Nested bootstrap participants reuse parent factory/orchestrator context where applicable |
| Filesystem immutable store `putIfAbsent()` | Direct `object.publish` participant | Reuses capture/XOSOMB parent operation |

## 3. Manifest policy compatibility

The approved .37.0-E Option A is the only selected mechanism for the recovery replay append path:

- Add the existing `archive.append` participant to both `recovery.restore` and `recovery.orchestrator`.
- Advance participant-manifest schema v2→v3; storage schema remains v3.
- Freeze exact historical v1/v2 manifest digests.
- Perform a separate explicit v2→v3 manifest migration only for integrity-valid storage-v3 databases in OPEN mode with zero leases and null active freeze identity.
- Preserve mode, epoch, unrelated state, all leases, .33 receipts and .35 metadata; append an immutable migration receipt atomically with the digest CAS.
- No automatic constructor migration, lease deletion, freeze reset or RECOVERY_REQUIRED recovery is permitted.

The Option A approval is design approval only. Until its implementation is separately approved and implemented, the current runtime manifest remains unchanged and nested archive append under restore cannot be treated as operationally available.

## 4. Bootstrap and active-pair re-open rule

All six identified persistence constructors require synchronous bootstrap scopes: attempt ledger, audit sink, archive provider, activation store, target-pair resolver/registry, and prepared-anchor store. The resolver's active-pair re-open path is not exempt: constructing fresh audit/archive adapters during `resolve()` must run the corresponding bootstrap participant before DDL, triggers or conditional backfill.

Coordinator control-plane database initialization remains coordinator-owned bootstrap and must not recursively acquire an evidence-store participant.

## 5. Explicit exclusions

- XOSOMB adapter standalone invocation is forbidden, not a second top-level operation.
- Pure serialization, hashing, signature verification and network-policy helpers are not independent protected-store writers.
- Read-only orphan reconciliation and anchor reconciliation remain read-only.
- Quiescence coordinator state/lease/receipt writes are control-plane writes, not evidence-store participants.
- Test-only process fixtures and synthetic fault-injection writes are excluded from production source coverage.
- No production composition root, route, scheduler or launcher was identified in the bounded repository search; this is not proof about external or untracked processes.

## 6. Remaining .37.0 closure evidence

This policy addendum does not close .37.0. Still required:
1. Verify the exact current source tree and all 36 production TypeScript files against the mapping, including active-pair resolver re-open constructor paths.
2. Produce/validate a machine-checkable source-symbol → participant/operation → test inventory for all 29 participant IDs and eight operation kinds.
3. Verify all 29 participant IDs have intended non-test source targets; distinguish direct public entry, nested-only entry and bootstrap.
4. Re-run repository-wide import/re-export/callsite search at the exact reviewed SHA and record bounded search scope.
5. Carry the manifest-v3 digest/migration into a separately approved implementation slice after .37.0 closes.
6. Do not begin .37.1 until .37.0 is formally closed.

No runtime, manifest, coordinator database, lease, receipt, audit/archive row, immutable object or recovery candidate was modified. No tests/CI were run. Production remains **BLOCKED**.
