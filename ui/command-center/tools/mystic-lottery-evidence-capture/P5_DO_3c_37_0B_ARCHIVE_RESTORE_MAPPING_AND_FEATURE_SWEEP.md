# P5.DO.3c.37.0-B — Archive Restore Mapping & Feature Source Sweep

**Status: PARTIAL SOURCE SWEEP RECORDED — .37.0 REMAINS OPEN**  
**Baseline:** main `0b03bfe95abce74bd27dc206d2e57c6c3678d5ca`  
**Scope:** `ui/command-center/tools/mystic-lottery-evidence-capture/`  
**Tree inventory:** 112 files = 36 production TypeScript source files, 39 test/fixture TypeScript files, 37 Markdown documents  
**Runtime changes:** none  
**Tests/CI:** not run by this source audit  
**Production:** **BLOCKED**

## 1. Concrete archive restore adapter — resolved

The concrete implementation mapped to participant `archive.restore` is:

- `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.restoreCanonicalEntries(entries)`
- Source blob: `17dc97b9499c626cd64b7dae92f61080a2d6268f`

Its caller path is:

```text
LotteryEvidenceCaptureRecoveryOrchestrator.recover()
  -> restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()
     -> archiveTarget.restoreCanonicalEntries()
        -> append(each canonical entry)
        -> get(each archive record for exact-byte read-back)
        -> verify the complete restored chain
```

The cross-store restore helper is:
- `LotteryEvidenceCaptureSqliteRecovery.ts`
- `restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()`
- Source blob: `e446d32a1953c8636c8e28e9456bed1715f09fec`

The orchestrator invokes this helper before target-pair registration and activation promotion. The restore contract is one complete `recovery.restore` operation, with nested `audit.restore` and `archive.restore` participants. The archive participant must cover the entire replay, per-entry read-back and final chain verification. Nested `append()` calls must reuse the parent operation lease; a guard around each append alone is insufficient.

**Mapping decision:** `archive.restore` maps to `restoreCanonicalEntries()` as the concrete archive adapter method. The complete multi-store boundary is `restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()`.

## 2. Additional archive mutation entry points found

The source sweep found two additional exported archive-writing helpers and one archive restore drill. They are important because they write through the archive publisher without using the concrete `restoreCanonicalEntries()` method.

| Entry point | Observed behavior | Required coordinator mapping | Current production callsite evidence |
|---|---|---|---|
| `archiveLotteryEvidenceCaptureAuditCheckpoint()` in `LotteryEvidenceCaptureAuditCheckpointArchiveCoordinator.ts` | Reads/verifies archive head, signs next entry, calls publisher.append, then verifies full persisted chain | Complete `checkpoint.recovery` operation; nested `archive.append` | Search found its definition and test calls, no production composition callsite |
| `appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry()` in `LotteryEvidenceCaptureAuditCheckpointArchiveStore.ts` | Calls publisher.append for one serialized chain entry | `archive.append` participant; nested when called from a larger operation | Search found its definition and test calls, no other caller |
| `runLotteryEvidenceCaptureRecoveryDrill()` in `LotteryEvidenceCaptureRecoveryDrill.ts` | Copies the complete source chain by repeated destination.append calls, performs exact-byte read-back and verifies destination chain | Complete `recovery.restore` operation with nested `archive.restore`; do not model each append as the whole restore | Search found its definition and test calls, no production composition callsite |

These helpers are real exported source entry points, even though current code search found no production composition caller. They must not be silently omitted from the coordinator coverage map. The recovery drill is described as synthetic/local, but it still mutates the supplied destination archive and therefore needs a protected scope or an explicit, enforceable test-only restriction.

No new participant ID is required for these paths: the existing operation policies already include `checkpoint.recovery`, `archive.append`, `recovery.restore` and `archive.restore`.

## 3. Feature-directory source sweep

The recursive Git tree was complete (`truncated=false`). All 36 non-test TypeScript source files were inventoried. The source sweep distinguished:
- persistent protected-store writers;
- complete logical operations that call those writers;
- read-only diagnostics/reconciliation;
- pure validation, serialization, cryptographic and network-policy helpers;
- coordinator control-plane persistence, which is not itself an evidence-store participant.

### 3.1 Protected writer and bootstrap inventory

| Source / entry point | Protected effect | Required participant / operation |
|---|---|---|
| `LotteryEvidenceCaptureWorker.capture()` | attempt lifecycle, immutable object publication, audit append, checkpoint/archive work, optional independent anchor advancement | `lottery-worker.capture` |
| `LotteryEvidenceCaptureWorkerRuntime.capture()` | generation lease and delegated Worker capture | `lottery-worker.runtime-capture` spanning delegated Worker work |
| `XosombCaptureExecutionWorker.execute()` | attempt lifecycle, adapter execution, audit append | `xosomb.capture` / `capture.xosomb.direct` |
| `XosombCaptureExecutionAdapter.execute()` | transport then injected immutable-store publication | Approved Contract A: nested-only under `xosomb.capture`; `object.publish` nested |
| `SqliteLotteryEvidenceCaptureAttemptLedger` constructor | SQLite schema/index bootstrap | `attempt.bootstrap` |
| Attempt ledger `reserve`, `renewLease`, `markStored`, `markAudited` | durable attempt state transitions | corresponding `attempt.*` participants |
| `SqliteLotteryEvidenceCaptureAuditSink` constructor | schema, triggers, legacy chain backfill | `audit.bootstrap` |
| Audit sink `append`, `prepareCheckpointBatch`, `markCheckpointBatchArchivedVerified`, `restoreRecoverySnapshotParts` | audit/chain/outbox writes and candidate restore | `audit.append`, `audit.outbox.prepare`, `audit.outbox.acknowledge`, `audit.restore` |
| `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider` constructor | archive schema and append-only triggers | `archive.bootstrap` |
| Archive provider `append`, `restoreCanonicalEntries` | archive append and complete restore replay | `archive.append`, `archive.restore` |
| `SqliteLotteryEvidenceCaptureRecoveryActivationStore` constructor / `compareAndSwap` | activation pointer schema / CAS | `activation.bootstrap`, `activation.cas` |
| `LotteryEvidenceCaptureRecoveryTargetPairResolver` constructor / `register` | registry directory and SQLite schema / registry insert | `registry.bootstrap`, `registry.register` |
| `LotteryEvidenceCaptureRecoveryTargetPairFactory.create()` | candidate directory creation and construction of audit/archive adapters | `recovery.factory` plus nested `audit.bootstrap` and `archive.bootstrap` |
| `restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()` | two-database restore, exact-byte read-back and trust verification | `recovery.restore` with nested `audit.restore` and `archive.restore` |
| `LotteryEvidenceCaptureRecoveryOrchestrator.recover()` | complete preflight, candidate allocation, restore, registry, activation CAS and fresh resolution | `recovery.orchestrator` across complete workflow |
| `promoteLotteryEvidenceCaptureRecoveryCandidate()` | activation CAS and post-commit read-back | Must be nested under `recovery.orchestrator` or reject unscoped direct invocation |
| `SqliteLotteryEvidenceCapturePreparedAnchorStore` constructor / `persistPrepared` / `clearPrepared` | prepared-anchor schema and state writes | `anchor.prepared.bootstrap`, `anchor.prepared.persist`, `anchor.prepared.clear` |
| `advanceLotteryEvidenceCaptureIndependentRecoveryAnchor()` | prepared state, external provider compare-and-append, read-back, signature verification and clear | `anchor.advance` across complete flow; nested `anchor.provider.cas` |
| `FileSystemLotteryEvidenceCaptureImmutableStore.putIfAbsent()` | temp write, flush, hard-link publication and cleanup | `object.publish` |
| `archiveLotteryEvidenceCaptureAuditCheckpoint()` | complete archive append/sign/read/verify | `checkpoint.recovery` with nested `archive.append` |
| `runLotteryEvidenceCaptureRecoveryDrill()` | full archive destination replay and read-back | `recovery.restore` with nested `archive.restore` |

### 3.2 Read-only or non-protected source paths

The following source groups were identified and are not evidence-store writer participants on their own:

- Pure contract, serialization, hashing, signature, chain-verification and recovery-snapshot helpers.
- DNS resolver, HTTPS transport and network-policy helpers. Network activity is part of the enclosing XOSOMB operation; it does not independently write the protected evidence stores.
- `LotteryEvidenceCaptureOrphanReconciler.reconcile()`: read-only ledger/object-key inventory comparison.
- `LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic`: reads private temporary copies and writes only its temporary diagnostic workspace; it still requires a genuine coordinator-issued freeze capability before reading a consistent source snapshot.
- `LotteryEvidenceCaptureIndependentRecoveryAnchorReconciliation`: read/verification reconciliation; any invoked provider mutation must remain within the separately scoped anchor operation.
- `LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestation`: serialization/cryptographic attestation helper.
- `LotteryEvidenceCaptureQuiescenceCoordinator`: owns its own control-plane SQLite state, schema migrations, leases and receipts. Its persistence is coordinator control-plane behavior, not an evidence-store participant. Bootstrap must be performed once before protected adapters are admitted; it must not recursively require a participant lease from itself.
- `LotteryEvidenceCaptureRecoveryDrill` is not read-only despite being a drill: it writes the supplied destination and is therefore listed in section 2 as a protected path.

### 3.3 Test and fixture boundary

The tree contains 39 `.test.ts` / process-fixture TypeScript files. Test-only subprocess `spawn()`/`fork()`, direct SQLite tampering and temporary-file mutations are not production writers and must remain test-scoped. The static TLS certificate/private key source is test fixture material only.

## 4. Production-facing composition and callsite findings

Repository code search for:
- `new XosombCaptureExecutionAdapter`
- `new XosombCaptureExecutionWorker`
- `new LotteryEvidenceCaptureRecoveryOrchestrator`
- `new LotteryEvidenceCaptureRecoveryTargetPairResolver`
- the exported archive append/restore helpers

found test instantiations and source definitions, but no verified production composition root for the capture feature. This is consistent with the README's stated opt-in / not-production-activated boundary. The result is a source-search finding, not proof that no external or unindexed launcher exists.

The XOSOMB adapter is constructed in its own unit test, Worker test and end-to-end synthetic integration test. The Worker source accepts an injected adapter port. Contract A remains approved, but runtime enforcement is still absent.

## 5. Remaining source-to-manifest closure work

This sweep improves the inventory but does not close .37.0. The remaining closure artifact must explicitly include:
1. The three additional archive mutation entry points in section 2.
2. The exact operation/participant nesting and fail-closed behavior for every exported multi-step helper, including standalone invocation policy.
3. Constructor/bootstrap ownership and factory-created nested adapters, without double-acquiring operation leases.
4. Direct-mutator behavior for each public adapter method.
5. A full production import/re-export/callsite cross-reference, including the XOSOMB adapter path outside the tools directory.
6. A mechanical coverage matrix mapping every manifest participant to at least one source entry point and every protected source entry point to a participant/operation, with explicit justified exclusions.
7. A test inventory for each mapping, including the direct-entry and freeze/drain adversarial cases.

The participant manifest is an allowlist, not proof of use. Source names and documentation references alone do not demonstrate that coordinator scopes are enforced.

## 6. Safety and disposition

- No runtime source was modified.
- No test or CI result is claimed.
- No database, lease, receipt, archive entry, audit record, immutable object or recovery candidate was changed by this audit.
- No migration, cleanup, restore, freeze or process-fencing operation was run.
- .37.0 remains **OPEN** pending a checked source-to-manifest coverage artifact and review of all direct helper policies.
- .37.1 canonical coordinator bootstrap must not begin until .37.0 is formally closed.
- Production remains **BLOCKED**.
