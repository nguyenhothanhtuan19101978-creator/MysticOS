# P5.DO.3c.31a — Quiescence Coordinator and Process-Shared Lease Model

**Status: DESIGN ONLY — IMPLEMENTATION AND MACHINE 2 VERIFICATION PENDING**  
**Reviewed main baseline:** 7e0891909f1e1d27e3f04eb0f2d7b4b29494a000  
**Parent design:** P5_DO_3c_31_COORDINATED_QUIESCENCE_BARRIER_DESIGN.md  
**Production: BLOCKED**

## 1. Decision sought

Choose a process-shared mechanism that can:

- prevent new evidence-related operations from entering after maintenance freeze begins;
- account for operations already in flight, including direct Worker calls and XOSOMB execution;
- let independent captures continue concurrently during normal operation;
- let a maintenance coordinator wait until all participating operation leases have been released;
- issue an unforgeable, epoch-bound freeze capability to the read-only diagnostic;
- fail closed after owner/process failure rather than silently expiring a lease or reopening admission.

This document selects a **durable operation-lease table with a freeze state machine** as the preferred design for the next implementation review. It does not implement the coordinator or authorize a real freeze.

## 2. Why a long-lived SQLite transaction is not the normal-operation lease

The parent .31 design considered holding `BEGIN IMMEDIATE` on one gate database while a writer performs its work. That is viable as a simple exclusion primitive, but it serializes all such normal writers behind one SQLite write lock. Holding a synchronous SQLite transaction open across an async capture, transport, signing or archive call also couples a database transaction to potentially long external work.

The preferred refinement is:

- use short `BEGIN IMMEDIATE` transactions on the coordinator database only to claim/release operation-lease rows or change coordinator state;
- commit those coordinator transactions before doing application work;
- hold a durable lease row for the complete logical operation;
- allow multiple independent operation-lease rows to coexist while mode is OPEN;
- transition mode to FREEZING atomically so no new operation lease can be claimed;
- wait until every earlier operation lease is released before changing to FROZEN and running the diagnostic.

This makes the SQLite database a process-shared admission/accounting authority, not a mutex held across every normal capture. SQLite continues to serialize actual writes on each evidence database in its normal way. The coordinator does not claim to make four SQLite files one atomic transaction.

## 3. Coordinator database and state model

Use one dedicated persistent coordinator database at a canonical, configured path shared by every process that can participate in this installation. It is separate from activation, registry, audit, archive, attempt-ledger and prepared-anchor databases. It is coordination state, not evidence and not a recovery anchor.

### 3.1 Suggested schema

The final schema and migration version must be reviewed before implementation. Minimum logical records:

**coordinator_state** — one singleton row:

- `schema_version`;
- `mode`: `OPEN`, `FREEZING`, `FROZEN`, or `RECOVERY_REQUIRED`;
- monotonically increasing `epoch`;
- `freeze_id`, `freeze_owner_instance_id`, `freeze_started_at_utc`;
- `participant_manifest_digest`;
- bounded last-receipt reference/digest.

**operation_leases** — one row per admitted top-level operation:

- random unique `lease_id`;
- the epoch in which it was admitted;
- operation kind and code-defined participant ID;
- host/process identity: configured host-instance ID, PID, process-start/instance nonce;
- acquired timestamp and last-observed/heartbeat timestamp.

**freeze_receipts** — bounded metadata for completed, aborted or failed freeze attempts:

- freeze ID and epoch;
- owner/process identity;
- participant-manifest digest;
- start/end UTC;
- drain outcome and number of leases observed;
- diagnostic report digest/status, when one exists;
- release outcome.

Do not persist request bodies, event payloads, credentials, private keys, raw lease capabilities or other secrets. Retention/rotation of coordinator receipts must not delete evidence or silently alter an active state.

### 3.2 State transitions

| Current mode | Operation | Next mode | Required guard |
|---|---|---|---|
| OPEN | Claim operation lease | OPEN | Claim and mode check in one short `BEGIN IMMEDIATE` transaction |
| OPEN | Begin freeze | FREEZING | Exact owner; increment epoch; persist freeze ID and participant digest atomically |
| FREEZING | Release an earlier operation lease | FREEZING | Exact lease ID, epoch and process owner |
| FREEZING | All pre-freeze leases drained | FROZEN | Recount under transaction; owner and epoch still match |
| FREEZING | Drain deadline reached | FREEZING | Return drain-pending; no diagnostic; remain closed to new work |
| FREEZING | Explicit abort before diagnostic starts | OPEN | Same owner/epoch; record abort; no source copy began |
| FROZEN | Diagnostic verified and clean release | OPEN | Exact freeze capability; no active operation leases; receipt committed |
| FROZEN | Diagnostic error or release uncertainty | RECOVERY_REQUIRED or remain FROZEN | Never reopen automatically |
| Any non-OPEN mode | Owner/process disappears | RECOVERY_REQUIRED after controlled startup/reconciliation | Never infer completion from stale metadata |

The exact transition from a process crash while FREEZING/FROZEN to RECOVERY_REQUIRED must itself be an explicit reconciliation step. A new process must not manufacture a successful diagnostic or silently reset the mode.

### 3.3 Claim/release race

Claiming a lease and beginning a freeze must both use short write transactions against the same coordinator database.

- If a claim commits first, its row is an existing lease and the freeze waits for it.
- If the freeze transition commits first, the subsequent claim reads a non-OPEN mode and is rejected.
- A lease admitted in an earlier epoch may release while mode is FREEZING.
- No new lease may be admitted in FREEZING, FROZEN or RECOVERY_REQUIRED.

This ordering is the core admission guarantee. It is valid only for code paths that are required to obtain a coordinator lease before any relevant side effect.

## 4. Operation-lease semantics

### 4.1 Full logical operation boundary

A capture-operation lease must be acquired before request execution, source transport, or any object/database mutation, and remain held through:

1. attempt reservation and lease renewals;
2. authorized transport and immutable object publication;
3. audit append and audit-chain update;
4. checkpoint outbox preparation, archive append, archive read-back and outbox acknowledgement;
5. independent-anchor advancement/prepared-anchor persistence when configured;
6. final attempt-ledger transition and return.

The durable coordinator row does not hold a SQLite transaction during these steps. It only represents that the operation is still in flight. Consequently, multiple capture operations can remain active concurrently.

A recovery-mutation lease must cover candidate construction/schema initialization, both-store restore, exact read-back, registry registration, activation compare-and-swap, and post-commit resolution. A diagnostic freeze must wait for that entire recovery operation, not merely for its final activation SQL statement.

### 4.2 Nested calls and direct adapter calls

Preferred implementation mechanism: a coordinator-owned scoped operation context, with an `AsyncLocalStorage` context used only to propagate the current in-process capability through awaited nested calls.

- A top-level public operation obtains one durable row.
- Nested audit, archive, registry, activation, restore, checkpoint or anchor methods reuse that same scoped lease; they do not recursively claim a second row.
- A direct call into a mutating adapter without an existing valid context obtains its own top-level operation lease.
- A detached asynchronous task must not continue writing after its enclosing scope completes; the capability is marked released and must fail validation.
- A different process or worker thread has no inherited authority and must claim its own durable row.
- The process-local async context is not the cross-process lock. The shared SQLite coordinator row/state is the cross-process authority.

This avoids both a local-only mutex and nested SQLite gate deadlock. The team must review whether AsyncLocalStorage is acceptable for every supported execution mode; if not, pass an explicit lease capability through the call graph. Do not mix implicit and explicit ownership rules without a documented precedence.

### 4.3 Writer/participant classes required in the manifest

At minimum, the code-versioned participant manifest must cover:

- LotteryEvidenceCaptureWorker direct capture entry;
- LotteryEvidenceCaptureWorkerRuntime delegated capture entry;
- XosombCaptureExecutionWorker direct execution entry;
- attempt-ledger reserve/renew/markStored/markAudited;
- audit append, legacy backfill/bootstrap, checkpoint outbox prepare/acknowledge, restore;
- archive append and restore;
- target-pair factory/schema bootstrap and registry registration;
- recovery orchestrator, candidate restore, activation CAS and post-commit resolution;
- independent-anchor advancement and prepared-anchor persist/clear, including the provider compare-and-append;
- filesystem immutable object publication during a capture;
- any maintenance, migration, repair or cleanup operation that can modify the protected recovery set.

The manifest is an expected code-reviewed set, not proof by self-registration. Runtime registration by an arbitrary caller must not be allowed to make an incomplete participant set look complete. Tests and source review must demonstrate that every exported mutating entry point is covered.

## 5. Adapter bootstrap and constructor-time writes

The source inventory found that adapter constructors are not read-only:

- activation store constructor creates its pointer table and configures SQLite;
- target-pair resolver constructor creates the registry table;
- audit sink constructor creates tables/triggers and may backfill a legacy audit chain;
- archive provider constructor creates the archive table/triggers;
- target-pair factory constructs audit/archive adapters for newly allocated candidate stores.

A gate added only around `append()`, `register()` or `compareAndSwap()` would leave these writes outside the barrier.

Preferred bootstrap contract:

1. Resolve and validate the single configured coordinator database path.
2. Initialize the coordinator schema under its own serialized bootstrap transaction.
3. Acquire a `adapter-bootstrap` operation lease.
4. Only within that validated scope, open/create evidence SQLite files and perform schema DDL, trigger/index creation or permitted legacy backfill.
5. Release the bootstrap lease only after every adapter has completed initialization.
6. Fail closed if a persistent adapter is opened or initialized without an active bootstrap/maintenance capability.

A later implementation may split constructors from async initialization, or preserve synchronous constructors while requiring a validated bootstrap context. The API choice must be explicit. No constructor may silently create a protected evidence DB before the coordinator has admitted the bootstrap operation.

## 6. Freeze algorithm

The preferred coordinator flow:

1. Verify expected participant-manifest version/digest and canonical coordinator path.
2. In a short transaction, require OPEN, increment epoch, set FREEZING, and persist freeze owner/ID.
3. Reject every new operation-lease claim.
4. Wait for all rows admitted before the freeze epoch to be released. A timeout returns `drain-pending`; do not start the diagnostic and do not silently reopen admission.
5. When no prior lease remains, recheck mode/owner/epoch and transition to FROZEN in a short transaction.
6. Mint an in-memory freeze capability bound to the coordinator instance, freeze ID, owner and epoch. Keep its secret material out of the database and report.
7. The diagnostic validates this capability against coordinator-owned runtime state and durable FROZEN state before starting, during long copy/verification phases, and immediately before finalizing its report.
8. If the diagnostic reports verified and the coordinator can commit a clean release receipt, transition FROZEN → OPEN.
9. If the diagnostic fails, source state is uncertain, the owner is lost, or release cannot be confirmed, remain blocked and require reconciliation. No implicit `finally { mode = OPEN }` on arbitrary exceptions.

The capability is a runtime authority, not a TypeScript-shaped object or boolean. Reconstructing an object with the same fields must not recreate authority. A stale epoch or released capability is invalid.

## 7. Process crash, stale leases and recovery policy

Do not use lease TTL expiry as permission to delete a lease. A slow transport, paused debugger, overloaded host or clock anomaly must not make a live writer disappear from the accounting set.

- Heartbeat/last-seen values may support diagnostics and operator investigation; they are not automatic expiry authority.
- A crashed process can leave an operation-lease row behind. The row remains durable and is reported with its recorded owner metadata; the coordinator does not infer that it is stale merely because a new coordinator instance starts.
- While mode is OPEN, the current lease table cannot distinguish a live operation owned by another process from an abandoned row. A freeze therefore counts every such row and remains FREEZING/drain-pending until it is released or explicitly reconciled. It never starts the diagnostic while the row remains.
- Automated PID-only liveness is insufficient because PIDs can be reused. The .32 core deliberately does not implement automatic process-death detection. The .33 follow-on accepts a signed statement from a separately trusted authority, but does not itself establish process-start identity or provision that authority; production evidence must still bind the exact host/process incarnation and all possible writers.
- The .33 follow-on implements a narrow stale operation-lease reconciliation path: a trusted Ed25519 authority signs the exact freeze and lease identity, and the coordinator records an append-only receipt before deleting only that row. It does not auto-expire leases and it deliberately leaves mode RECOVERY_REQUIRED. External authority provisioning, process-incarnation evidence and operator recovery approval remain required before operational freeze use. Stale FREEZING/FROZEN freeze-owner takeover is still not implemented.
- If the freeze owner process crashes after FROZEN, the next process must not assume the diagnostic completed. The durable state remains blocked until reconciliation.
- Do not automatically delete stale lease rows, clear a freeze, close busy SQLite handles, mutate activation state or discard candidate/source evidence.

This policy prefers a visible maintenance outage over a false claim of quiescence. RPO/RTO effects are not measured by this design.

## 8. Storage and platform boundary

The coordinator database must be on a local, persistent Windows NTFS volume for the currently declared Machine 2 environment, with exactly one configured canonical location shared by every participating process on that host.

- Do not put the coordinator database on a network share or use it as a multi-host distributed lock.
- Use short SQLite transactions, a bounded busy timeout, explicit transaction cleanup and a reviewed journal/synchronous configuration.
- A busy timeout is a wait bound, not evidence that a missing participant is safe.
- File path normalization, directory ACLs, symlink/junction policy, backup treatment and behavior after volume replacement need an implementation review.
- The design does not prove power-loss durability of directory entries, WORM, independent custody or provider retention.

## 9. Required synthetic tests for the lease model

All tests use isolated temporary directories and synthetic data.

1. Two independent processes claim concurrent capture leases while OPEN; both are admitted.
2. A freeze transaction wins the claim race; subsequent process claims are rejected.
3. A claim wins the race; freeze waits until that exact lease is released.
4. A long async capture keeps its lease while no SQLite transaction is held on the coordinator DB.
5. Nested Worker → audit → checkpoint → archive → outbox → anchor calls reuse one operation lease and do not deadlock.
6. Direct Worker and XOSOMB execution paths claim leases before any adapter, transport or object-store side effect.
7. Every mutating adapter entrypoint refuses a call without an active lease/bootstrap context.
8. Constructor DDL and legacy backfill cannot run outside the bootstrap lease.
9. FREEZING drain timeout starts no diagnostic and admits no new work.
10. Explicit pre-diagnostic abort reopens only with the same freeze owner/epoch and records an abort receipt.
11. Process termination leaves a stale lease or freeze state; restart fails closed and does not auto-expire it.
12. Forged, stale, cross-coordinator, wrong-owner, wrong-epoch, released and double-released capabilities fail closed.
13. Successful diagnostic receipt is committed before OPEN is restored; failed diagnostic/release does not silently reopen.
14. All existing evidence-capture, recovery, Worker runtime, XOSOMB, adapter and feature-folder regressions remain passing.
15. Type safety: `tsc -p tsconfig.lottery-worker.json --noEmit`.

Source-callsite review remains mandatory. A passing test suite cannot prove that an unenumerated direct writer does not exist.

## 10. Open decisions for .31b

- Confirm AsyncLocalStorage or require explicit capability threading across all supported process/worker modes.
- Choose whether adapter constructors remain synchronous under a bootstrap scope or migrate to explicit async initialization.
- Define the full participant manifest and its versioning/compatibility rule.
- Define the canonical coordinator path, ACLs and bootstrap behavior for first creation or volume replacement.
- Provision and independently review the external .33 owner-termination authority, evidence custody and process-incarnation verification contract.
- Review whether external independent-anchor provider writes and filesystem object publication belong inside the same full-operation lease (preferred) or require separate coordinated participants.
- Define freeze receipt retention and recovery without deleting source evidence.

## 11. Safety boundary

This document is a design proposal only. It does not add coordinator code, gate any writer, change Worker behavior, create or inspect a production database, stop a runtime, copy live evidence, contact an anchor provider, or authorize an operational freeze.

**Disposition:** .31a selects the durable operation-lease/freeze-state model. The .33 signed-attestation reconciliation primitive is now implemented, but its external trust authority/process-incarnation proof and stale freeze-owner takeover remain open, as do the direct-writer inventory and .31b adapter integration. Production remains **BLOCKED**.


## Follow-on: P5.DO.3c.33

The signed stale-operation-lease reconciliation primitive and its remaining trust boundary are documented in [P5_DO_3c_33_STALE_OWNER_RECONCILIATION_AND_EVIDENCE_LEDGER.md](./P5_DO_3c_33_STALE_OWNER_RECONCILIATION_AND_EVIDENCE_LEDGER.md). It does not detect process death, recover a stale freeze owner, or reopen admission.
