# P5.DO.3c.32 — Quiescence Coordinator Core Implementation

**Status: .32 CORE IMPLEMENTED AND MACHINE 2 VERIFIED; .33 SIGNED-ATTESTATION FOLLOW-ON IMPLEMENTED, MACHINE 2 VERIFICATION AND EXTERNAL TRUST PROOF PENDING**  
**Reviewed main baseline:** 86bf6ee7ec4796a6615effadd9315e2d9f94dccc  
**Latest core/test revision before this documentation update:** 5a59044bc9012f332f449f83aa215540a57f8dfe  
**Design inputs:** P5_DO_3c_31A_QUIESCENCE_COORDINATOR_AND_LEASE_MODEL.md and P5_DO_3c_31B_ADAPTER_AND_DIRECT_WRITER_INTEGRATION.md  
**Production: BLOCKED**

## 1. Scope delivered

The first isolated implementation slice adds:

- `LotteryEvidenceCaptureQuiescenceParticipants.ts`: a static, code-owned participant list and operation-to-participant allowlist;
- `LotteryEvidenceCaptureQuiescenceCoordinator.ts`: a process-shared SQLite coordinator with durable operation leases, nested scoped context, direct participant claims, synchronous bootstrap scopes, freeze state transitions, freeze capabilities and receipts;
- `LotteryEvidenceCaptureQuiescenceCoordinator.test.ts`: synthetic tests for admission, nested leases, freeze/drain, receipt ordering, stale rows and capability rejection.

No existing audit, archive, activation, registry, attempt-ledger, prepared-anchor, Worker, XOSOMB or object-store adapter has been modified to use this coordinator. No adapter constructor has been changed. The coordinator is not instantiated by a production composition root.

## 2. Implemented coordinator contract

### 2.1 Durable SQLite state

A dedicated persistent SQLite file stores:

- singleton coordinator state: schema version, mode, epoch, freeze identity/owner, manifest digest and last error code;
- active operation lease rows: lease ID, epoch, operation kind, participant IDs, participant-manifest digest, host/PID/process-instance metadata and acquisition time;
- freeze receipts: freeze ID/epoch/owner, participant digest, start/end timestamps, result, observed active lease count, diagnostic report SHA-256 and bounded reason code.

The coordinator uses WAL, `synchronous = FULL`, a bounded SQLite busy timeout and short `BEGIN IMMEDIATE` transactions for schema initialization, lease claim/release and state transitions. It does not hold a coordinator SQLite write transaction over a network request, signing call or other async operation.

The coordinator refuses `:memory:`, canonicalizes the parent directory, rejects a final database path that is a symlink/non-regular file, and refuses an unsupported schema version or changed participant-manifest digest without an explicit migration. This path check is not a substitute for reviewed Windows ACLs, volume controls or protection against every filesystem race.

### 2.2 Operation and participant scopes

- `runOperation(kind, work)` claims one durable operation row before invoking work.
- A nested operation is allowed only when its code-defined participants are a subset of the parent scope. It reuses the parent's lease.
- `runParticipant(id, work)` reuses the active scope when the participant is allowed; a direct call without a parent claims a one-participant lease.
- `runSynchronousParticipant(id, work)` provides the same direct/nested behavior for synchronous adapter bootstrap/DDL and rejects a Promise-returning callback.
- A module-level `AsyncLocalStorage` propagates in-process context. It is not the cross-process lock. Every process/coordinator connection shares the durable SQLite lease table.
- Nested async participant scopes are counted by the parent context. The top-level operation waits for every nested wrapper that already started to settle before releasing its durable row, even when a caller accidentally omits await. A dropped nested Promise rejection is observed by the parent and causes the top-level operation to fail after draining. A task scheduled to start only after the parent callback settles sees an inactive context and is rejected by subsequent guarded participant calls.
- A release failure attempts to move coordinator mode to `RECOVERY_REQUIRED`; it never reopens admission as a fallback.

The policy manifest currently names Worker/runtime capture, XOSOMB execution, attempt-ledger mutations, audit and archive writes, constructor bootstrap, activation CAS, registry registration, recovery, anchor advancement and object publication. The manifest digest is stored with coordinator state and every operation lease.

### 2.3 Freeze state machine

Implemented transitions:

- `OPEN → FREEZING`: increments epoch and records one freeze owner/ID in a transaction; new lease claims are rejected from this point.
- `FREEZING → FROZEN`: rechecks exact owner/epoch and confirms no operation lease from an earlier epoch remains.
- `FREEZING → OPEN`: explicit `abortFreezeBeforeDiagnostic()` only; writes an abort receipt and never deletes existing leases.
- `FROZEN → OPEN`: `completeFreeze()` validates capability and zero active leases, inserts a completed receipt with report digest, then updates state to OPEN in the same transaction.
- `FROZEN → RECOVERY_REQUIRED`: `failFreeze()` records a bounded diagnostic failure and does not reopen admission.

A drain timeout returns `drain-pending`, leaves mode FREEZING and starts no diagnostic. `validateFreezeCapability()` requires the exact in-memory capability object, owning coordinator, freeze ID/epoch, durable FROZEN state and zero active leases. Copying the object's visible fields does not recreate capability authority.

### 2.4 Restart and abandoned lease boundary

The core deliberately does **not** auto-expire lease rows or infer process death from PID alone.

- A synthetic child-process test writes a lease row and exits without releasing it. A newly constructed coordinator preserves the row and reports its owner metadata.
- A subsequent freeze sees that row and remains FREEZING/drain-pending; it does not start the diagnostic and does not admit new work while FREEZING.
- In OPEN mode, the current core cannot determine whether a pre-existing lease row belongs to a live process or a crashed process. It therefore does not automatically label the row stale or delete it. A freeze waits for every row.
- PIDs can be reused; the .32 core does not provide process-start identity or liveness proof. The follow-on .33 adds an explicit signed-attestation reconciliation API, but the external supervisor authority and process-incarnation proof remain unprovisioned. This is not full crash recovery.

The .33 follow-on now provides a signed-attestation receipt-and-row-reconciliation primitive without TTL deletion. Operational use still requires a separately trusted supervisor authority, process-incarnation/child-writer termination evidence, stale freeze-owner takeover and a reviewed recovery-to-OPEN decision. Until these are implemented and reviewed, an unresolved lease can hold a freeze indefinitely.

## 3. Synthetic test coverage added

The new test file covers:

1. durable OPEN state and manifest digest across close/reopen;
2. concurrent operation leases on separate coordinator SQLite connections;
3. nested participant and nested operation reuse of the same lease ID/epoch;
4. direct adapter participant lease claim/release;
5. synchronous bootstrap scope and rejection of async work from the synchronous scope;
6. participant allowlist enforcement and cross-coordinator context rejection;
7. FREEZING rejection of new work, drain-pending behavior, FROZEN transition and receipt-before-OPEN transaction;
8. explicit pre-diagnostic abort without deleting a live lease;
9. a child process that exits leaving a persisted lease row, with no automatic expiry after restart;
10. forged and cross-instance freeze capability rejection;
11. diagnostic failure transitions to RECOVERY_REQUIRED and blocks new work;
11. an unawaited nested async participant keeps its parent's lease active until it settles;
12. a Promise accidentally returned from a synchronous bootstrap scope leaves the coordinator RECOVERY_REQUIRED with the lease row retained;
13. a dropped nested participant rejection propagates to the parent operation and the parent lease is released only after drain;
14. correct release when an operation callback throws `undefined`.

These are synthetic coordinator tests. The abandoned-row fixture inserts a lease row from a child Node process that exits without release; it does not kill a process running the coordinator's own operation callback. The tests do not prove all repository writers use the API, OS process-death detection, Windows NTFS ACL behavior, multi-host coordination, actual adapter integration, or production quiescence.

## 4. Known implementation gaps

- The adapter/constructor integration in .31b is **not implemented**. Existing writers can still bypass this new coordinator because they have not been injected/wrapped.
- The participant manifest is an initial code-owned allowlist, not yet a source-audited proof that every actual mutator invokes the right participant.
- Synchronous bootstrap scopes exist in the core, but no existing adapter constructor uses them.
- No coordinator singleton or canonical production path is wired; tests create isolated temporary databases.
- The .32 core has no automatic process-start/liveness proof. The .33 API requires an externally signed attestation, but real authority provisioning, process-incarnation verification and stale freeze-owner takeover remain open.
- No Windows ACL, NTFS volume replacement, directory durability, service account or deployed multi-process composition test was performed.
- The read-only diagnostic still uses its previous boolean attestation. It has not been migrated to a coordinator freeze capability.
- The existing Worker runtime has not gained reusable maintenance pause/resume behavior.
- No production database was created, opened, modified or copied by this change.

## 5. Machine 2 verification commands

From `ui/command-center` on Machine 2:

```powershell
npm ls vitest
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureQuiescenceCoordinator.test.ts
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture
node .\node_modules\typescript\bin\tsc -p .\tsconfig.lottery-worker.json --noEmit
```

Record the focused test result, complete folder suite, Vitest version and TypeScript output against the exact commit. Machine 2 operator-supplied verification is recorded in Section 6. These results are scoped to the stated code/configuration revisions and do not establish adapter coverage or production readiness.

## 6. Machine 2 verification record (operator-supplied, 2026-12-06)

Machine 2 reported the full feature-folder run on the 32 coordinator code/test revision (`5a59044bc9012f332f449f83aa215540a57f8dfe`; the subsequent `60c56046` change updated documentation only):

- Vitest version shown by the runner: **4.1.10**.
- Complete feature-folder suite: **37 test files passed / 37 total**.
- Tests: **331 passed / 331 total**.
- Duration: **61.27 seconds**.
- The coordinator test file appears in the full-suite output with **11 tests passed**.
- The output excerpt also contains a preceding run duration of 1.87 seconds, but its test-file summary is not present in the supplied excerpt; this record does not infer a separate focused-test count from that fragment.
- TypeScript command on Machine 2: `node .\\node_modules\\typescript\\bin\\tsc -p .\\tsconfig.lottery-worker.json --noEmit`; the operator supplied the invocation followed by no diagnostics/output. Recorded as **PASS** for `tsconfig.lottery-worker.json` at synced `main` commit `391e82d4411adf7ead76ec64997c1ab41f48f3df` (the commits since the tested coordinator code revision contain documentation/README changes only).

The Vitest and TypeScript results are Machine 2 operator-reported evidence, not independently executed tests in this review environment. They do not verify adapter integration or operational freeze behavior.

## 7. Safety disposition and next slice

The .32 core is an isolated coordinator primitive, not an operational barrier until every writer and constructor is integrated and source-audited. Do not instantiate it in a production service, use it to freeze actual evidence files, or treat the participant list as proof of coverage.

Next work, after Machine 2 verification and review:

1. review and provision the .33 external attestation authority/process-incarnation evidence contract; design stale freeze-owner takeover and recovery-to-OPEN approval;
2. verify the static participant manifest against the source-callsite inventory;
3. implement foundation adapter injection/bootstrap/direct-mutator enforcement in a separate slice;
4. wrap complete Worker, XOSOMB, checkpoint, recovery and anchor operations;
5. migrate the diagnostic from boolean attestation to runtime freeze capability;
6. add cross-process integration and full regression evidence.

**Current disposition:** the .32 coordinator core and its Machine 2 evidence remain recorded as 37 files / 331 tests PASS (including 11 coordinator tests), Vitest 4.1.10, plus `tsconfig.lottery-worker.json` TypeScript PASS with no diagnostics at synced main commit `391e82d4411adf7ead76ec64997c1ab41f48f3df`. The follow-on .33 signed-attestation reconciliation primitive is on main but its Machine 2 verification is pending. External supervisor trust, process-incarnation evidence, stale freeze-owner takeover, recovery reopening, adapter coverage and operational freeze readiness remain open. Production remains **BLOCKED**.


## Follow-on: P5.DO.3c.33

See [P5_DO_3c_33_STALE_OWNER_RECONCILIATION_AND_EVIDENCE_LEDGER.md](./P5_DO_3c_33_STALE_OWNER_RECONCILIATION_AND_EVIDENCE_LEDGER.md) for the signed Ed25519 owner-termination attestation contract, exact lease matching, append-only reconciliation receipts, schema-v1 safe migration and remaining trust/operational gates.