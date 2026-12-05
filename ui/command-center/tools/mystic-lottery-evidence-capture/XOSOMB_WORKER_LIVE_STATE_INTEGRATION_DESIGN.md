# XOSOMB Worker Live-State Integration & Handle-Lifecycle Design

Status: **DECISIONS ACCEPTED; OPT-IN RUNTIME AND SYNTHETIC TESTS IMPLEMENTED ON MAIN; MACHINE 1 VERIFICATION PENDING; PRODUCTION WIRING NOT AUTHORIZED**
Date: 2026-12-05
Predecessor: `P5_DO_3c_27_INDEPENDENT_RECOVERY_ANCHOR_DESIGN.md`, section 27.3c.4
Related implementation:
- `LotteryEvidenceCaptureRecoveryOrchestrator.ts`
- `LotteryEvidenceCaptureRecoveryTargetPairResolver.ts`
- `LotteryEvidenceCaptureRecoveryActivation.ts`
- `SqliteLotteryEvidenceCaptureRecoveryActivationStore.ts`
- `LotteryEvidenceCaptureWorker.ts`

## 1. Objective

Define how a future capture-worker runtime obtains the audit and archive dependencies named by the durable recovery activation pointer, and how it safely transitions between generations without closing database handles that are still in use.

The 27.3c.4 recovery control plane can allocate, restore, activate, resolve and verify a pair. It deliberately does not change the dependencies already injected into `LotteryEvidenceCaptureWorker`. This proposal addresses that remaining runtime lifecycle gap.

This document is a design proposal only. It does not authorize changing Worker wiring, enabling live capture, adding a route/scheduler, using production records or keys, or activating a production pair.

## 2. Existing source facts

- `LotteryEvidenceCaptureWorkerOptions` injects fixed `audit`, optional `checkpointArchive`, and optional `independentRecoveryAnchor` dependencies at construction.
- The Worker retains those options for its lifetime. It has no close/drain/dispose lifecycle today.
- `capture()` performs archive recovery and anchor verification before reservation, then appends audit, performs archive recovery and anchor verification again before marking the attempt `audited`.
- `recoverPendingCheckpointArchives()` and `ensureIndependentRecoveryAnchor()` use the same injected audit/archive dependencies.
- A capture may be in progress while another caller requests a recovery activation. Closing the old SQLite stores immediately after pointer promotion would therefore risk invalidating in-flight operations.
- The attempt ledger and immutable object store are separate injected dependencies and are not identified by the recovery activation pointer in the current design.
- The recovery orchestrator returns only after exact pointer read-back, resolver reopen, canonical snapshot verification and signed-anchor verification. A committed-but-unresolvable result is a hard operational block, not permission to fall back.

## 3. Proposed runtime boundaries

Introduce a runtime owner above individual Worker instances. It owns:
1. The activation store and trusted resolver used to resolve the current pointer.
2. A factory that constructs a Worker instance from a verified resolved pair plus stable non-pair dependencies (transport, immutable object store, attempt ledger, signing configuration, clock and policy).
3. A generation slot containing the verified pointer, pair identity, Worker instance, pair handles, in-flight lease count and lifecycle state.
4. Admission control for new capture/recovery operations.
5. A drain-and-retire protocol for superseded Worker generations.

The Worker itself should remain focused on one fixed dependency set. Avoid mutating private Worker options or swapping individual handles midway through an operation.

## 4. Startup and fail-closed rules

1. Runtime startup reads the current activation pointer and resolves it through the trusted resolver.
2. It validates pointer schema/generation/identity/digest, exact canonical snapshot bytes, archive and audit chains, and signed-anchor trust before constructing the first Worker.
3. Missing, malformed, unknown, mismatched, stale, untrusted or unresolvable state prevents Worker creation and capture admission.
4. No fallback to constructor-supplied legacy audit/archive stores or an older pointer generation is allowed once pointer-based mode is enabled.
5. A committed-but-unresolvable activation leaves admission closed until explicit reconciliation succeeds.

The first implementation must be opt-in and test-only. Existing non-pointer Worker construction remains unchanged until a separate migration decision explicitly selects pointer-based runtime mode.

## 5. Operation leases and generation pinning

Every operation that can touch the audit/archive pair must acquire one generation lease before its first store access and release it in a `finally` path.

The lease pins the operation to one immutable Worker generation for its entire logical operation. It must cover:
- pending archive recovery;
- independent-anchor reconciliation/advancement;
- capture audit append and checkpoint publication;
- any explicit recovery or maintenance operation that touches the pair.

A lease must not be released between the two anchor checks inside one capture. Otherwise a generation transition could split a single capture across different audit/archive pairs.

The runtime must reject new leases when a slot is draining, retired, failed, or no longer the verified active generation. Lease release must be idempotent and observable for deterministic tests.

## 6. Refresh, promotion and drain protocol

When a newly activated pointer is observed:

1. Resolve and fully verify the candidate generation before exposing it.
2. Stop admitting new operations to the old generation.
3. Publish the new verified generation for new operations only after its Worker and dependency bundle are completely constructed.
4. Allow operations already holding old-generation leases to finish against the old pair.
5. Wait for the old generation's lease count to reach zero, subject to an explicit bounded shutdown policy.
6. Close old audit/archive handles only after the drain completes.
7. Mark the old slot retired. Do not delete, rename, overwrite or reuse its database files.

The implementation must define how it observes pointer changes (explicit refresh call or a bounded polling owner). No hidden background scheduler should be introduced as part of the first increment. A refresh failure must not replace the last known-good slot with partially resolved dependencies. If the authoritative pointer has committed to an unresolvable generation, however, the runtime must not continue treating an older generation as current: it must close admission and surface reconciliation-required state.

The pointer promotion itself remains owned by the existing recovery orchestrator. Runtime refresh is read/resolve/construct/drain only; it must never perform a second CAS or invent a generation.

## 7. Concurrency and failure invariants

- At most one generation is admitted for new operations at a time.
- Each operation uses exactly one pair identity from start to finish.
- A generation cannot close while its lease count is nonzero.
- A failed candidate resolution never partially mutates the active Worker.
- A pointer generation change cannot cause an operation to mix audit from one pair with archive from another.
- No automatic rollback of the pointer is allowed when post-commit resolution fails.
- Drain timeout does not authorize forced closure of live handles. It leaves the old pair preserved and reports a shutdown/reconciliation failure.
- Repeated refresh of the same exact pointer is idempotent and does not create duplicate Worker instances or close the active pair.
- A stale refresh result must not overwrite a newer verified generation.
- Non-pair dependencies (attempt ledger, immutable object store, transport, trust configuration) require explicit lifetime and compatibility rules; they must not be silently assumed to move with the audit/archive pair.

## 8. Required synthetic test matrix

Use temporary SQLite pairs, synthetic snapshots and test-only keys. Do not use production keys, real evidence, live network access or external destinations.

1. Startup resolves and verifies the exact current pair before Worker construction.
2. Missing/malformed/unknown/digest-mismatched/untrusted pointer prevents Worker construction and capture admission.
3. A capture holds one generation lease across both anchor gates and audit/archive work.
4. Refresh installs a new verified generation for new operations while an existing operation remains pinned to the old generation.
5. Old handles remain open until the final old-generation lease is released.
6. A drain timeout never force-closes handles and blocks unsafe retirement.
7. Candidate resolver/factory/Worker-construction failure leaves the prior slot unmodified unless the authoritative pointer itself has moved, in which case admission fails closed.
8. A committed-but-unresolvable pointer closes admission and never silently falls back.
9. Two concurrent refresh attempts cannot install an older generation after a newer one.
10. Repeated refresh of the same pointer is idempotent.
11. An operation cannot mix audit/archive dependencies from different pair identities.
12. Close failures are surfaced and the pair is preserved; no automatic file deletion or pointer rollback occurs.

## 9. Acceptance gates

- A documented runtime state machine and ownership boundary are reviewed before code changes.
- The runtime is opt-in; existing Worker callers and tests remain behaviorally unchanged until explicitly migrated.
- Every pair-touching operation is generation-pinned by a lease.
- New operations are admitted only against a fully resolved and verified pointer generation.
- Old handles close only after all operations using them have completed.
- Fail-closed, no-fallback and no-rollback behavior is covered by synthetic tests.
- TypeScript and targeted Vitest pass on the user's machine before the increment is accepted.
- No live capture, scheduler, endpoint, production source, production key, cloud provider, external transfer, billing or production activation is included.

## 10. Accepted owner decisions — 2026-12-05

1. **Pointer-based mode remains opt-in and parallel.** Existing direct Worker dependency injection is not replaced. Any later cutover requires the complete integration suite and a separately accepted shadow run.
2. **Drain timeout defaults to 5000ms.** It is configurable. One monotonic deadline begins when a generation is retired and is not restarted by a later stop or fail-closed path. On timeout, the runtime emits a warning, returns `refreshed-drain-pending` or `drain-pending`, and never force-closes busy handles. The final lease release closes the retired pair.
3. **Attempt ledger and immutable object store are shared independently of pair generation.** The same `sharedDependencies` object and its exact resource references are passed to every Worker factory invocation. Only the resolved audit/archive pair changes between generations.
4. **Refresh is manual only.** Callers must invoke `refresh()` explicitly. No timer, polling loop, scheduler or automatic refresh process is introduced.

## 11. Runtime implementation on main

Implemented files:
- `LotteryEvidenceCaptureWorkerRuntime.ts`: opt-in runtime owner, verified startup, manual pointer refresh, monotonic pointer/generation checks, capture-generation leases, bounded drain, delayed close after the last lease, fail-closed behavior and orderly stop.
- `LotteryEvidenceCaptureWorkerRuntime.test.ts`: synthetic tests for startup/fail-closed, configured/default drain timeout, unchanged refresh, busy-generation drain timeout, shared ledger/object-store identity, unresolved-pointer block, in-flight preservation, same-generation substitution and rollback, failed Worker construction/retry, stale pointer during Worker construction, close-failure retry, coalesced refresh, and stop timeout.
- `LotteryEvidenceCaptureRecoveryOrchestrator.test.ts`: real temporary-SQLite integration tests for pointer-runtime startup, an append-only audit event followed by stop/restart and current-pair verification, idempotent activation retry using the original seed digest after live growth, startup rejection after tampering with an audit event, and startup rejection after corrupting an archive-chain signature.

The existing `LotteryEvidenceCaptureWorker.ts` and its constructor contract are unchanged. Callers opt in by constructing `LotteryEvidenceCaptureWorkerRuntime` and supplying a Worker factory that binds the resolved pair's audit/archive handles while reusing the supplied shared dependencies.

Suggested Machine 1 verification from `ui/command-center`:

```powershell
npm ls vitest
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture
node .\node_modules\typescript\bin\tsc -p .\tsconfig.lottery-worker.json --noEmit
```

The implementation has been committed to `main`; these tests and type-check have **not** been executed in the assistant environment. Machine 1 results are required before acceptance. The shadow run, production integration, automatic polling, live capture, Scheduler and endpoint wiring remain out of scope. Production readiness remains **BLOCKED**.
