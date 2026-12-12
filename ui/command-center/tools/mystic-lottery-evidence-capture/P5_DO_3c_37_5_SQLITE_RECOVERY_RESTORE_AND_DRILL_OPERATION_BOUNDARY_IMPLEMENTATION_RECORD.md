# P5.DO.3c.37.5 — SQLite Recovery Restore & Drill Operation Boundary

**Disposition: IMPLEMENTED — targeted local acceptance evidence recorded; production remains BLOCKED.**

This record documents the coordinator boundary added to the direct SQLite recovery restore helper and the synthetic recovery drill. It is a narrow implementation record under the coordinator-first integration plan; it does not close the complete .37 integration plan.

## 1. Scope

The implementation protects two exported recovery entry points:

1. `restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()`
2. `runLotteryEvidenceCaptureRecoveryDrill()`

It also connects the existing `LotteryEvidenceCaptureRecoveryOrchestrator.recover()` flow to the canonical dependency when invoking SQLite restore.

No new participant ID, operation policy, manifest digest, coordinator storage schema, evidence-store schema, production composition, route, scheduler or service was introduced by this slice. The existing manifest-v3 policy is relied upon for nested `archive.append` under `recovery.restore` and `recovery.orchestrator`.

## 2. Implemented boundaries

### 2.1 Direct SQLite restore

`restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()` now requires the canonical `LotteryEvidenceCaptureQuiescenceCoordinatorDependency` and validates the dependency graph before admitting work.

The complete restore is held inside one `recovery.restore` operation lease and its `recovery.restore` participant. Within that lease:

- Both targets are preflighted as empty before the first write.
- Audit restoration is admitted as `audit.restore`.
- Archive restoration, replay and provider read-back are admitted as `archive.restore`.
- Canonical snapshot equality and signed-anchor trust verification complete before the operation returns.
- A partial cross-database restore returns the explicit failure contract requiring **both** target databases to be discarded and a fresh empty pair to be allocated. The implementation does not delete either database.

Coordinator nested-operation aggregation is normalized only when the aggregate contains the known SQLite restore failure contract. Other coordinator failures continue to propagate.

### 2.2 Recovery drill

`runLotteryEvidenceCaptureRecoveryDrill()` now requires and validates the same canonical dependency. One `recovery.restore` lease covers:

- `recovery.restore` participant admission;
- the complete `archive.restore` replay/read-back/verification lifetime;
- every nested `archive.append` destination write;
- exact-byte read-back for each record; and
- final full-chain signature and independently anchored head verification.

The drill remains synthetic/local. It does not establish independent archive custody, provider WORM guarantees, production RPO/RTO or production durability.

### 2.3 Orchestrator integration

`LotteryEvidenceCaptureRecoveryOrchestrator.recover()` passes its validated canonical dependency into the SQLite restore helper. The orchestrator's reported nested-operation failure handling recognizes the `restore-abandoned` disposition only when the aggregated nested errors are represented in that result. Candidate-pair abandonment remains a report/state transition; no target database is automatically deleted or reused.

## 3. Focused regression coverage

The changed test coverage verifies:

- direct restore holds audit and archive writes under one `recovery.restore` lease;
- both restore participants observe the same lease identity;
- direct restore is rejected during `FREEZING` before either target is mutated;
- a partial restore preserves the explicit both-databases-disposable failure contract;
- retry succeeds only with a newly created empty target pair;
- recovery drill archive appends run inside one shared `recovery.restore` lease;
- recovery drill admission is rejected during `FREEZING` before destination writes; and
- orchestrator recovery handles the reported `restore-abandoned` result without masking unrelated coordinator failures.

## 4. Exact source baseline

The following are the exact Git blob SHAs present on `main` at the source baseline recorded for this document:

| File | Git blob SHA |
|---|---|
| `LotteryEvidenceCaptureSqliteRecovery.ts` | `64a3f226665edd1c589d1aff2b4110ababea9a8b` |
| `LotteryEvidenceCaptureSqliteRecovery.test.ts` | `0f21550376c8801ec2d2dfbd7fcfdbb9c130f479` |
| `LotteryEvidenceCaptureRecoveryDrill.ts` | `ed0fc8b2acd036f40bf3239b4f87d42f83ddc22d` |
| `LotteryEvidenceCaptureRecoveryDrill.test.ts` | `4f601663716815fa5b893436e9fed7b60f507890` |
| `LotteryEvidenceCaptureRecoveryOrchestrator.ts` | `c803e021a84d05251b1f4444d329c2ceb38ae9d8` |
| `LotteryEvidenceCaptureQuiescenceParticipants.ts` (policy dependency) | `e1186354230c60cb211f4de622c229f40b953b99` |

The source baseline was `dde85f1f35c4b79dbe2b43825df5f7422cda7b23`. The five changed implementation/test files above were compared with the exact formatted files supplied in the operator's ZIP; their Git blob SHAs matched. The participant manifest file is listed as a policy dependency, not as a file changed by this slice.

## 5. Operator-supplied local verification

Windows PowerShell, Node v24.18.0, Vitest 4.1.10:

| Gate | Result | Evidence qualification |
|---|---|---|
| Focused recovery cluster | **PASS — 3 files / 34 tests** | Operator supplied Vitest output: 3 passed, 34 passed, 0 failed |
| Prettier | **PASS — 5 files** | Operator supplied `All matched files use Prettier code style!` |
| ESLint | **PASS** | Operator supplied final `PRETTIER: PASS | ESLINT: PASS | TYPESCRIPT: PASS` |
| TypeScript worker project | **PASS** | Operator supplied final PASS for `tsc -p tsconfig.lottery-worker.json --noEmit` after replacing a non-erasable constructor parameter property with an explicit class field |

The Vitest result was obtained before the formatting-only ZIP synchronization and the equivalent constructor-field syntax correction. No recovery behavior was changed by those formatting/type-syntax updates. No claim is made that this document author independently executed the local gates.

The local status output showed the five Recovery files modified alongside five pre-existing local Quiescence Coordinator/Manifest formatting changes. The Recovery files were synchronized through the ZIP and exact blob-SHA comparison; the five Quiescence local modifications were not included in this slice or committed by it.

## 6. Explicit non-claims and safety boundary

- No real coordinator database was migrated, frozen or modified.
- No production audit/archive database, activation pointer, target-pair registry or recovery candidate was opened or changed.
- No target database was deleted, renamed, rolled back or automatically reused.
- The recovery drill is not evidence of independent custody, WORM retention, host power-loss durability, or measured RPO/RTO.
- No production service, route, scheduler, endpoint, live capture or activation was enabled.
- Production remains **BLOCKED**.

## 7. Remaining coordinator-first integration work

This record closes only the direct SQLite restore/drill boundary. The broader .37 plan remains open. The remaining boundaries must be checked against current source and tests, in dependency order, including checkpoint outbox-to-archive drain, candidate factory/paired adapter initialization, independent recovery-anchor advancement through provider read-back and prepared-state completion, and the diagnostic cutover from the caller-supplied freeze boolean to a coordinator-issued freeze capability. Windows OS-level process fencing and production operational gates remain separate work.

**Disposition:** accept the SQLite recovery restore/drill boundary as implemented with the operator-supplied targeted evidence above. Do not interpret this record as closure of .37, production readiness or authorization for live capture.
