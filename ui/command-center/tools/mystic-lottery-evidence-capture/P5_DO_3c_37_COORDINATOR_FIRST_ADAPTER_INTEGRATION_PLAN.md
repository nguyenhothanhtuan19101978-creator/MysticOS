# P5.DO.3c.37 — Coordinator-First Adapter Integration Plan

**Status: IMPLEMENTATION PLAN — DESIGN REVIEW REQUIRED BEFORE CODE CHANGES**  
**Branch policy:** direct to `main`, in separately reviewed implementation commits  
**Reviewed main baseline:** `33ace124ce7ea161a45a1104b058abe43519ddb6`  
**Design authority:** .31b adapter/direct-writer integration; .32 coordinator core; .36 Windows supervisor fencing; .36-B source-level writer/process ownership reconciliation  
**Production:** **BLOCKED**

## 1. Purpose

This plan defines the controlled path from the existing isolated quiescence coordinator to complete application-level writer participation. It does not redesign the coordinator, duplicate its lease model, or implement Windows process supervision.

The primary objective is to ensure that every mutation capable of changing protected Lottery Evidence Capture state is admitted through the same durable coordinator before its first side effect and remains covered until its complete logical operation settles.

The existing .31b design remains authoritative for the scoped operation context, participant policy, direct-mutator fallback, synchronous bootstrap, diagnostic capability and composition-root rules. The .32 coordinator core remains the implementation base. This plan translates those decisions into dependency-ordered implementation slices and acceptance evidence.

## 2. Current baseline and verified gaps

### 2.1 Existing coordinator capability

The .32 source provides:

- process-shared SQLite state and durable operation lease rows;
- code-owned participant/operation allowlists and a stored manifest digest;
- `runOperation()`, nested `runParticipant()` and synchronous `runSynchronousParticipant()`;
- AsyncLocalStorage propagation for in-process nested scopes;
- freeze admission/drain state transitions and owner-bound freeze capabilities;
- receipts and fail-closed handling for unresolved leases.

The coordinator's own tests validate these primitives. They do not establish that production adapters invoke them.

### 2.2 Existing integration gap

The .32 implementation record explicitly states that Worker, runtime, XOSOMB, attempt ledger, audit, archive, activation, registry, prepared-anchor and object-store adapters were not injected with the coordinator or wrapped. No production composition root instantiates it. The recovery diagnostic still accepts the legacy boolean `captureAdmissionFrozen`.

The .36-B source reconciliation further records that the current participant manifest is an intended allowlist, not a mechanical proof of source-callsite coverage. Constructor DDL/backfill, multi-store recovery, external anchor calls, object publication and direct adapter entry points must all be covered.

### 2.3 Scope boundary

This plan covers application-level coordinator integration and its synthetic tests only. It does not establish OS-level writer ownership, Windows Job Object containment, service identity, NTFS ACLs, external writer fencing or production deployment.

## 3. Non-negotiable invariants

1. One canonical coordinator instance and one canonical coordinator database path per future host composition.
2. Coordinator schema and participant manifest are initialized before any protected adapter constructor can cause a side effect.
3. Every protected writer uses the same coordinator identity and compatible manifest digest.
4. Every logical multi-step operation obtains one top-level durable lease before its first relevant side effect and retains it until all nested awaited work settles.
5. Nested participants reuse the exact parent lease; they cannot widen the parent's compiled allowlist.
6. A direct mutator invocation without a parent context must acquire its own participant lease or fail closed.
7. Constructor DDL, triggers, registry initialization and legacy backfill are guarded synchronous bootstrap participants.
8. No legacy public unguarded constructor or mutator path remains after its migration slice.
9. Detached asynchronous work cannot continue mutating after its owning operation releases its lease.
10. Freeze rejects new claims, drains all pre-existing operations, and issues a diagnostic capability only after the coordinator confirms the exact FROZEN epoch and zero active leases.
11. Diagnostic code cannot release a freeze or reopen admission. Only the freeze owner completes the receipt-ordered release flow.
12. Preserve all current lease rows, receipts, audit/archive entries, manifests, immutable evidence objects and recovery candidates. No TTL deletion or PID-only stale-owner inference.
13. No capture route, scheduler, service, live network transport or production composition is activated by this plan.
14. Production remains **BLOCKED** throughout all slices.

## 4. Dependency-ordered implementation slices

Each slice is a separate code change on `main`, with its own focused tests, review and exact-SHA evidence. Do not combine all adapters into one broad refactor.

### 37.0 — Source-callsite closure and API contract

**Goal:** close any remaining ambiguity between the manifest and actual exported writer entry points before changing constructors.

Tasks:
- Enumerate every exported constructor/factory and mutating method for the protected stores and operations.
- Trace direct and indirect call paths, including re-exports, helper functions, callbacks, background work and external provider requests.
- Confirm the actual coordinator API signatures, operation kinds, participant IDs and manifest digest from source; do not copy illustrative signatures from .31b as if they were implemented APIs.
- Produce a source-to-participant mapping test inventory.
- Record each read method that opens a write-intent transaction or mutates metadata, and classify it explicitly.
- Confirm all protected file/database roots and external write targets that belong to the application-level quiescence boundary.

Exit criteria:
- Every mutating entry point and constructor side effect has exactly one documented participant or a reviewed exclusion.
- Every top-level logical operation has a fixed operation kind and compiled participant set.
- No unresolved ambiguity remains about direct-call behavior or awaited lifetime.

No runtime changes are made in this planning sub-slice.

### 37.1 — Canonical coordinator bootstrap and dependency contract

**Goal:** establish the reusable dependency contract without enabling a production service.

Tasks:
- Define a typed required coordinator dependency for protected adapter construction.
- Define the canonical coordinator initialization sequence and configuration validation.
- Ensure coordinator schema/manifest initialization completes before adapter construction.
- Define graph validation that rejects mixed coordinator instances or manifest digests.
- Keep synthetic/test compositions isolated in temporary roots with fresh coordinator databases.
- Ensure missing coordinator or initialization failure prevents protected adapter construction before any evidence-store DDL.

Exit criteria:
- Unit tests prove coordinator initialization precedes every protected constructor.
- Missing/invalid coordinator dependency fails before adapter database paths are opened or changed.
- No default/no-op coordinator or optional bypass is available to production-facing constructors.

Boundary:
- This is a reusable composition primitive for tests and future explicitly approved compositions. It does not create or enable a production composition root, service, route or scheduler.

### 37.2 — Foundation adapter bootstrap and direct-mutator guards

**Goal:** protect low-level mutation boundaries so callers cannot bypass admission by invoking adapters directly.

Implementation order:
1. attempt ledger;
2. prepared-anchor store;
3. activation pointer store;
4. target-pair registry/resolver;
5. audit sink;
6. checkpoint archive provider;
7. filesystem immutable object store.

For each adapter:
- Require the same coordinator dependency.
- Wrap constructor DDL, triggers and any legacy backfill in the correct synchronous bootstrap participant.
- Wrap every direct mutator in its exact participant.
- Preserve read-only methods as read-only; document any write-intent transaction separately.
- Ensure nested calls reuse the parent operation lease and direct calls acquire a one-participant lease.
- Fail before mutation when the participant is missing, outside policy, stale, released or associated with another coordinator.

Special cases:
- Audit sink legacy chain backfill must remain fail-closed and must not silently repair partially present chain state.
- Archive replay/restore must be one participant boundary across the complete replay and read-back.
- Filesystem publication includes temporary write, flush and atomic publication; a guard around only the final link operation is insufficient.
- Candidate database constructors must receive the canonical coordinator before DDL.

Exit criteria:
- Each adapter's direct mutator and constructor tests prove lease admission occurs before the first side effect.
- Tests prove a freeze rejects direct calls before DB/file mutation.
- Existing persistence, idempotency, append-only, CAS and durability behavior remains unchanged.
- No adapter exposes an unguarded legacy overload.

### 37.3 — Whole-operation boundaries

**Goal:** hold one durable lease across complete business operations rather than separate SQL or filesystem calls.

Implementation order:
1. Worker capture;
2. Worker runtime admission and generation pinning;
3. XOSOMB execution;
4. checkpoint outbox-to-archive drain;
5. candidate factory and paired adapter initialization;
6. SQLite snapshot restore;
7. recovery orchestrator through registry, activation CAS and final read-back;
8. independent recovery-anchor advancement through external provider read-back and prepared-state completion.

Rules:
- The top-level lease begins before the first relevant read/reservation/transport/mutation boundary specified by .31b.
- Nested adapter participants reuse the exact lease.
- Runtime global admission is acquired before or atomically with generation pinning; FREEZING must reject before generation work starts.
- Every external request remains inside the logical operation lease until its outcome and required read-back are settled.
- No detached promise or callback may outlive the owning operation and retain write authority.
- Keep the existing stop() terminal semantics; do not smuggle maintenance pause/resume into this integration slice.

Exit criteria:
- Freeze/drain tests hold the operation open at each intermediate boundary and prove that FROZEN is impossible until the complete operation settles.
- Failure and retry semantics remain compatible with current attempt idempotency and recovery invariants.
- Recovery candidate failure remains fail-closed; do not activate or automatically delete candidate evidence.

### 37.4 — Diagnostic freeze-capability cutover

**Goal:** remove caller-supplied boolean attestation as the diagnostic's authority.

Tasks:
- Replace `captureAdmissionFrozen: boolean` with the coordinator-owned runtime capability.
- Validate exact coordinator identity, freeze ID, epoch, FROZEN mode and zero active leases.
- Revalidate during diagnostic copy/verification and before final source-manifest completion.
- Ensure capability cannot be forged by copying visible fields, reused after release, or accepted from another coordinator.
- Keep freeze release exclusively with the owner flow after the diagnostic report and receipt are finalized.
- Retain source/copy manifest digest checks as defense in depth, not as a replacement for admission proof.

Exit criteria:
- No public diagnostic path accepts a boolean as proof of freeze.
- Forged, stale, cross-instance, released and wrong-epoch capabilities are rejected.
- Diagnostic failure leaves coordinator state fail-closed and does not unconditionally reopen admission.

### 37.5 — Mechanical source coverage and adversarial proof

**Goal:** demonstrate that the code-owned manifest corresponds to real production source behavior.

Required tests:
- Every manifest participant constant is referenced by at least one intended production entry point.
- Every protected exported mutator and constructor side effect maps to a participant or an explicit reviewed exclusion.
- No participant is silently unused, missing or mapped to the wrong operation policy.
- Direct adapter calls claim leases; nested calls reuse lease ID/epoch.
- Different coordinator instance, wrong manifest digest, released context and disallowed participant fail closed.
- Unawaited nested participants are drained before lease release; dropped rejections propagate to the parent operation.
- A task starting after the parent operation settles cannot mutate using inherited AsyncLocalStorage context.
- Cross-process claim/freeze race is linearizable against the same coordinator database.
- Freeze waits across Worker, XOSOMB, checkpoint, recovery, anchor and filesystem publication boundaries.
- No timeout, heartbeat, PID absence or process exit automatically deletes a lease or reopens admission.
- Existing persistence and recovery suites remain green.

Exit criteria:
- A generated or mechanically checked coverage report ties manifest IDs to source symbols and test cases.
- All focused adversarial tests pass on the exact main SHA.
- Full feature suite and relevant TypeScript checks pass on Machine 2.

### 37.6 — Integration completion review (not production authorization)

**Goal:** decide whether application-level coordinator integration is complete enough to resume Windows supervisor implementation.

Required evidence:
- Exact source SHA and clean tracked working tree.
- Focused coordinator and adapter tests.
- Complete feature-folder test result.
- Relevant TypeScript project check.
- Existing lint/format/diff checks where applicable.
- Source-to-manifest coverage report.
- Machine 2 operator verification and exact Vitest version.
- Explicit list of remaining external/delegated writers and host-only evidence requirements.

Passing this review means only that application-level source integration is ready for the next separately approved OS-fencing phase. It does not authorize service installation, Job Object deployment, production capture or release.

## 5. Cross-slice test and regression contract

All tests must use synthetic inputs, temporary directories and isolated coordinator/evidence databases. Do not open, migrate, freeze, copy or write production evidence stores.

Minimum regression areas:
- coordinator state, manifest digest, lease claim/release and receipt ordering;
- synchronous constructor bootstrap and legacy audit-chain backfill;
- attempt reservation, renewal, stale-token fencing and stored-to-audited recovery;
- audit append-only chain, signed checkpoints and outbox/archive idempotency;
- activation CAS and recovery candidate exact-byte/read-back rules;
- filesystem content addressing, no-overwrite publication and existing durability capability report;
- Worker/XOSOMB process-crash recovery using test fixtures only;
- recovery orchestrator and independent anchor provider ambiguity handling;
- diagnostic capability validation and fail-closed behavior;
- all pre-existing feature-folder tests.

Machine 2 verification uses the repository's established PowerShell invocation:

```powershell
npm ls vitest
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture
node .\node_modules\typescript\bin\tsc -p .\tsconfig.lottery-worker.json --noEmit
```

Run focused test files for the changed slice before the complete feature-folder suite. Record exact command, exit code, test-file/test counts, duration, Vitest version and commit SHA. Do not substitute `npx vitest` or `npm exec -- vitest` in this PowerShell environment where the executable lookup is known to fail.

## 6. Rollout and repository workflow

- Continue direct development on `main`; do not create a feature branch unless explicitly requested.
- Before each slice, verify current `main` SHA and working-tree status.
- Preserve the untracked Machine 2 backup file:
  `tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureWorker.test.ts.machine2-backup`.
- Do not stage, delete, rename, overwrite or otherwise modify that backup.
- Keep each slice narrow enough to review its API and persistence impact independently.
- Complete source consistency review and relevant tests before pushing each commit.
- After push, Machine 2 verifies the exact commit; do not claim local/host verification from GitHub source inspection.
- Wait for required CI workflows and confirm all required workflows are green on the same SHA before closing an implementation milestone.
- If a slice changes schema or persistence semantics, require a separate migration/preservation review before execution. No migration is authorized by this plan.

## 7. Explicitly excluded work

This plan does not:
- implement or modify code by itself;
- install/register/start/stop a Windows service;
- create or configure a Windows Job Object;
- terminate processes or issue process-termination attestations;
- modify NTFS ACLs, service identities, protected-store paths or firewall rules;
- enable production composition, HTTP routes, schedulers, live network capture or external transfer;
- delete operation leases, freeze receipts, audit/archive entries, immutable objects or recovery candidates;
- infer stale ownership from timeout, heartbeat, PID absence or host unreachability;
- transition a coordinator to OPEN except through the already-reviewed coordinator owner protocol;
- authorize production deployment.

## 8. Approval gates and next action

This document is a plan, not an implementation authorization. After review, the next proposed coding slice is **37.1 — Canonical coordinator bootstrap and dependency contract**, preceded by closure of any remaining 37.0 source-callsite questions.

Do not start adapter constructor or mutator edits until the 37.1 dependency contract and test design have been reviewed. Do not start 37.2 until 37.1 is implemented and verified on the exact main SHA. Continue one slice at a time.

**Disposition:** .37 defines the coordinator-first implementation sequence using the existing .31b/.32 architecture. No runtime behavior is changed by this document. Production remains **BLOCKED**.
