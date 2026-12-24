# P5.DO.3c.36-B — Source-Level Writer & Process Ownership Reconciliation

**Status: DESIGN / SOURCE AUDIT ONLY — NO ADAPTER OR RUNTIME INTEGRATION IN THIS SLICE**  
**Reviewed branch:** `main`  
**Reviewed source baseline:** `4673d5d5a990caa545717ff244cb4f2d1ecd3a00` (the source-search baseline supplied for this audit; re-check the current branch head before implementation)  
**Depends on:** .31 coordinated quiescence design; .31a coordinator/lease model; .31b adapter and direct-writer integration design; .32 coordinator core; .33 signed stale-owner reconciliation; .34 takeover design; .35 schema-v3 preservation migration; .36 Windows supervisor fencing design  
**Production:** **BLOCKED**

## 1. Purpose and decision

This document reconciles the existing source-level writer inventory with the already-approved .31b adapter-integration design and the .36 Windows supervisor design.

The purpose is not to invent a second integration architecture. The .31b document already specifies the intended scoped-operation model, the participant IDs, constructor/bootstrap handling, direct-mutator behavior, diagnostic capability migration and future composition-root rules. The present .36-B slice records what the repository actually contains, identifies the difference between the existing design/manifest and enforced source behavior, and defines evidence required before implementation can be considered complete.

**Decision:** retain the .31b scoped operation context and durable coordinator lease as the target application-level writer boundary. Treat .36 Windows supervisor fencing as a separate outer OS/process boundary. Neither boundary substitutes for the other:

- Coordinator leases can prevent participating application code from starting or continuing protected mutations during a freeze.
- Windows process containment and independently trusted termination evidence can establish that a previously admitted process and its delegated writers can no longer write.
- Protected-store ACLs and writer-principal inventory must ensure that an uncoordinated process cannot bypass the coordinator by opening the files directly.

No one of these layers alone proves full quiescence.

## 2. Evidence classification

Use these labels throughout implementation reviews:

- **SOURCE-CONFIRMED:** directly represented by a current source file, method, type, or repository document.
- **DESIGN-DEFINED:** required by .31b/.36, but not implemented or not yet proven at source call sites.
- **NOT-ESTABLISHED:** repository evidence does not prove the property. Do not infer that it is absent from every deployed host.
- **HOST-ONLY:** requires Windows-host evidence such as SCM, process handles, Job Objects, NTFS ACLs, service identity or open-handle inspection.

A method appearing in a participant manifest is not proof that its implementation invokes the coordinator. A unit test for the coordinator is not proof that production adapters use it. A successful source search is not proof about untracked code, external launchers, deployed binaries or the Windows host.

## 3. Existing design and implementation facts

### 3.1 .31b already defines the integration target

`P5_DO_3c_31B_ADAPTER_AND_DIRECT_WRITER_INTEGRATION.md` already defines:

- one durable top-level operation lease covering a complete logical operation;
- nested adapter participants reusing that lease through the coordinator's scoped context;
- direct mutator calls claiming a one-participant lease;
- synchronous participant scopes for constructor DDL/bootstrap;
- code-owned participant allowlists rather than caller-selected participant sets;
- a coordinator-issued freeze capability replacing the caller-supplied diagnostic boolean;
- one future composition root injecting the same coordinator into all protected components;
- complete-operation boundaries for Worker, XOSOMB, checkpoint drain, recovery, anchor advancement and object publication.

Therefore, .36-B does not supersede .31b. It turns its proposed map into a source reconciliation and implementation acceptance checklist.

### 3.2 .32 coordinator core exists but is isolated

The repository contains:

- `LotteryEvidenceCaptureQuiescenceCoordinator.ts`
- `LotteryEvidenceCaptureQuiescenceParticipants.ts`
- `LotteryEvidenceCaptureQuiescenceCoordinator.test.ts`

The core exposes durable operation leases, nested participant scopes, synchronous participant scopes, freeze state transitions and runtime freeze capabilities. Its own test suite exercises these coordinator behaviors.

The .32 implementation record explicitly states that existing Worker, XOSOMB, audit, archive, activation, registry, attempt-ledger, prepared-anchor and object-store adapters were not modified to use the coordinator; constructors were not changed; and no production composition root instantiates it. The participant manifest is an initial code-owned allowlist, not proof of call-site coverage.

**Disposition:** coordinator primitive implemented; repository-wide writer enforcement not established.

### 3.3 Current feature README deployment boundary

The feature README states that no HTTP route, scheduler, UI action, production network transport or production service wiring is registered. Concrete local persistence adapters exist but are not enabled by a running service.

This is consistent with the current source architecture: the existence of adapter classes and worker runtime classes must not be described as an installed production service or a production process tree.

### 3.4 Diagnostic remains boolean-attested

`LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.ts` still accepts `captureAdmissionFrozen: boolean`. The README and .31b design identify this as an operator-supplied assertion, not proof of a coordinator-owned lock.

**Disposition:** diagnostic capability migration remains open. A boolean must never be upgraded rhetorically into a freeze proof.

## 4. Writer and side-effect inventory

The following is the implementation inventory. It identifies the logical boundary that must be guarded; it does not claim that the guards are already present.

| Area | Source / entry point | Protected side effects | Required participant / scope | Current disposition |
|---|---|---|---|---|
| Shared capture | `LotteryEvidenceCaptureWorker.capture()` | attempt reservation/renewal, transport, immutable publication, audit append, checkpoint work, anchor advancement and final ledger transition | `capture.worker.direct` under one complete operation lease | Design-defined; call-site enforcement not established |
| Runtime capture | `LotteryEvidenceCaptureWorkerRuntime.capture()` | admission and generation lease plus delegated Worker capture | `capture.worker.runtime` plus nested Worker participants; admission must be closed before work begins | Runtime exists; coordinator integration not established |
| XOSOMB capture | `XosombCaptureExecutionWorker.execute()` | attempt lifecycle, injected execution adapter, object publication, audit and final ledger state | `capture.xosomb.direct` under one complete operation lease | Design-defined; call-site enforcement not established |
| Attempt ledger | `SqliteLotteryEvidenceCaptureAttemptLedger.ts` | constructor DDL/index creation; `reserve()`, `renewLease()`, `markStored()`, `markAudited()` | `attempt.bootstrap`, `attempt.reserve`, `attempt.renew`, `attempt.mark-stored`, `attempt.mark-audited` | Adapter exists; injection/guard enforcement not established |
| Audit sink | `SqliteLotteryEvidenceCaptureAuditSink.ts` | constructor schema/trigger setup and legacy chain backfill; `append()`; checkpoint outbox transitions; recovery snapshot restore | `audit.bootstrap`, `audit.append`, `audit.outbox.prepare`, `audit.outbox.acknowledge`, `audit.restore` | Adapter exists; injection/guard enforcement not established |
| Archive provider | `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.ts` | constructor DDL/triggers; `append()`; `restoreCanonicalEntries()` replay | `archive.bootstrap`, `archive.append`, `archive.restore` | Adapter exists; injection/guard enforcement not established |
| Activation store | `SqliteLotteryEvidenceCaptureRecoveryActivationStore.ts` | constructor schema creation; `compareAndSwap()` | `activation.bootstrap`, `activation.cas` | Adapter exists; injection/guard enforcement not established |
| Target-pair registry | `LotteryEvidenceCaptureRecoveryTargetPairResolver.ts` | constructor registry schema; `register()` | `registry.bootstrap`, `registry.register` | Adapter exists; injection/guard enforcement not established |
| Candidate pair factory | `LotteryEvidenceCaptureRecoveryTargetPairFactory.ts` | candidate directory creation and paired adapter initialization | `recovery.factory` plus nested bootstrap participants | Factory exists; full-scope guard not established |
| Recovery restore | `LotteryEvidenceCaptureSqliteRecovery.ts` | restoring audit and archive candidate databases and exact read-back | `recovery.restore` plus `audit.restore` and `archive.restore` | Restore path exists; full-scope guard not established |
| Recovery orchestrator | `LotteryEvidenceCaptureRecoveryOrchestrator.recover()` | preflight, candidate allocation, restore, registry registration, activation CAS, resolution and post-commit verification | `recovery.orchestrator` across the entire workflow | Orchestrator exists; full-scope guard not established |
| Prepared anchor | `SqliteLotteryEvidenceCapturePreparedAnchorStore.ts` | constructor DDL; `persistPrepared()`, `clearPrepared()` | `anchor.prepared.bootstrap`, `anchor.prepared.persist`, `anchor.prepared.clear` | Adapter exists; injection/guard enforcement not established |
| Independent anchor | `advanceLotteryEvidenceCaptureIndependentRecoveryAnchor()` and provider adapter | complete local prepared-state + external provider CAS + exact read-back + signature verification + clear sequence | `anchor.advance`, `anchor.provider.cas` under one lease | Multi-store boundary design-defined; enforcement not established |
| Filesystem object store | `FileSystemLotteryEvidenceCaptureImmutableStore.putIfAbsent()` | temp-file write, flush and atomic immutable publication | `object.publish`; complete Worker/XOSOMB scope must remain held | Adapter exists; coordinator enforcement not established |
| XOSOMB ingestion adapter | `src/features/mystic-number-lab/ingestion/xosomb/XosombCaptureExecutionAdapter.ts` | external execution/transport and injected immutable-store publication | Must be included inside `capture.xosomb.direct`; verify every call path and whether it can be invoked independently | Source adapter exists; production composition/call path not established |
| Read-only recovery diagnostic | `LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic` | reads copied SQLite snapshots; correctness depends on all relevant source stores being quiesced | coordinator-owned freeze capability, not an ordinary writer lease | Still boolean-attested; migration open |

### 4.1 Important distinctions

1. **Whole-operation scopes are mandatory.** Guarding only individual SQL calls allows a freeze to occur between related mutations, for example between object publication and audit/ledger completion, or between audit archive append and outbox acknowledgement.
2. **Direct mutator entry points still need protection.** A public adapter method invoked outside Worker composition must acquire its own participant lease rather than silently bypassing the coordinator.
3. **Constructors are mutation entry points.** DDL, triggers, registry initialization and legacy backfill must occur only after coordinator initialization and inside synchronous bootstrap scopes. Constructing an adapter before injecting the coordinator is not acceptable.
4. **Recovery is a single multi-store operation.** Candidate allocation, both database restores, registry insertion, activation CAS and post-commit resolution must not be split into unrelated leases.
5. **External provider calls remain inside the logical lease.** Local SQLite cannot lock an external provider, but the operation lease must remain held until the request, exact read-back and final local state transition have settled.
6. **Object publication is part of quiescence.** It is not covered merely because it is a filesystem operation rather than a SQLite mutation.
7. **Read-only methods must be classified, not assumed.** The .31b design distinguishes read-only queries from writes and notes that a transaction such as `createCheckpoint()` may acquire a write lock without changing durable data. Implementation must preserve this distinction and document lock effects.

## 5. Participant manifest reconciliation

The current source manifest contains the following IDs:

- `capture.worker.runtime`, `capture.worker.direct`, `capture.xosomb.direct`
- `attempt.bootstrap`, `attempt.reserve`, `attempt.renew`, `attempt.mark-stored`, `attempt.mark-audited`
- `audit.bootstrap`, `audit.append`, `audit.outbox.prepare`, `audit.outbox.acknowledge`, `audit.restore`
- `archive.bootstrap`, `archive.append`, `archive.restore`
- `activation.bootstrap`, `activation.cas`, `registry.bootstrap`, `registry.register`
- `recovery.factory`, `recovery.restore`, `recovery.orchestrator`
- `anchor.prepared.bootstrap`, `anchor.prepared.persist`, `anchor.prepared.clear`, `anchor.advance`, `anchor.provider.cas`
- `object.publish`

The manifest's operation policies include Worker capture, runtime capture, XOSOMB capture, checkpoint recovery, recovery factory/restore/orchestrator and anchor advancement.

### 5.1 Reconciliation findings

- The manifest enumerates intended participant IDs, but source code has not yet been shown to invoke them at every corresponding entry point.
- The .31b document includes `diagnostic.freeze` in its initial proposed list; the current manifest does not expose it as an ordinary participant. This is not necessarily a defect: freeze ownership should remain a coordinator control-plane capability, not a writer participant lease. Keep it out of ordinary caller-selected operation policies and document the distinction.
- Constructor/bootstrap participants exist in the manifest, but the .32 implementation record says no protected adapter constructor has been changed to call `runSynchronousParticipant()`.
- A manifest ID for `capture.worker.runtime` does not prove the runtime acquires global admission before pinning a generation. This ordering must be tested.
- The XOSOMB adapter in `src/features/mystic-number-lab/ingestion/xosomb` must be verified as a dependency called only within the protected XOSOMB operation, or its direct invocation must independently obtain a coordinator scope.
- The manifest must be mechanically reconciled against source constants, method wrappers and test coverage. A handwritten checklist alone is insufficient.

**Disposition:** retain the current manifest as the intended initial allowlist, but do not label it complete or operationally enforced until source-to-manifest tests pass.

## 6. Process ownership and Windows boundary

### 6.1 Repository source findings

At the reviewed source baseline:

- Worker and XOSOMB classes execute injected adapters in-process; a worker class is not itself a separate OS process.
- Child-process usage visible in the feature area includes test fixtures and crash/recovery tests. Test-only `fork()`/`spawn()` calls are not production launch evidence.
- No production Lottery Evidence Capture process launcher or dedicated Windows service registration has been established by the reviewed feature README and Operations Manager inventory.
- The feature README explicitly says no production service wiring is registered.

This is a repository-source finding only. It does not prove that no external wrapper, manually launched Node process, differently named service or host-specific process exists on a Windows machine.

### 6.2 Required ownership chain

Before any production process can be considered fenced, implementation and host evidence must establish this complete chain:

1. A single approved composition root creates the coordinator before protected adapters.
2. Every writer-capable adapter and logical operation receives the same coordinator identity and compatible manifest digest.
3. A dedicated, least-privilege Windows service identity is selected for the future writer host.
4. Every process capable of writing the protected stores is launched through a supervisor-controlled boundary or explicitly inventoried as a delegated writer.
5. The supervisor retains handle-derived process-incarnation identity; PID is diagnostic only.
6. New process creation is serialized against shutdown/fencing; no in-flight launch can escape the closed launch gate.
7. Every child, broker, scheduled task, WMI/SCM/COM/RPC path, duplicated handle, remote worker and external queue writer is either fenced or proven unable to write the protected stores.
8. Protected-store ACLs restrict write access to the enumerated writer principals and required infrastructure identities.
9. Only after all application-level operations have drained and all OS-level writer paths are fenced may independently trusted evidence attest completion.
10. Any unknown or un-fenceable writer path yields `FENCING_INCOMPLETE`; no timeout or heartbeat converts it to success.

### 6.3 Separation of proofs

| Proof | Coordinator | Windows supervisor / host |
|---|---:|---:|
| Reject new participating application operations | Yes, when every entry point is integrated | No |
| Drain already-admitted logical operations | Yes, when all work is awaited and guarded | Can terminate/fence processes but does not replace logical drain |
| Identify exact process incarnation | Not by itself | Required |
| Contain child process tree | No | Required |
| Fence WMI/SCM/Task Scheduler/COM/RPC/delegated writers | No | Required |
| Restrict independent direct file writes | No | ACL / principal boundary required |
| Prove a diagnostic used a genuine freeze | Coordinator capability | Supervisor evidence is separate |
| Authorize recovery to OPEN | Not implied | Not implied; separate reviewed decision |

No process termination should be attempted as a substitute for normal coordinator drain. Conversely, a successful coordinator drain does not prove there are no unregistered writers with direct file access.

## 7. Required implementation sequence (not authorized by this document)

The following order is a dependency order, not permission to start coding:

1. **Source inventory closure:** inspect every production source file and exported entry point that can mutate a protected DB, object directory, external anchor or registry. Record direct and indirect call sites, constructor side effects, background callbacks and detached work.
2. **Coordinator composition contract:** define one canonical coordinator path, identity and lifecycle. Initialize coordinator schema and participant digest before any protected adapter constructor runs.
3. **Foundation adapter enforcement:** inject a required coordinator into every mutating adapter; wrap constructor DDL/backfill with synchronous bootstrap participants; wrap each direct mutator with the correct participant.
4. **Logical operation wrapping:** wrap complete Worker capture, runtime capture, XOSOMB execution, checkpoint recovery, recovery orchestration, candidate restore and anchor advancement. Keep each lease until every awaited nested operation and delegated request settles.
5. **Diagnostic capability migration:** replace `captureAdmissionFrozen: boolean` with an unforgeable, coordinator-owned capability bound to coordinator identity, freeze ID and epoch. Verify capability before, during and after snapshot work. Do not let the diagnostic release or reopen admission.
6. **Static coverage proof:** add tests that map every manifest participant to a concrete production call site and reject missing/unreferenced participants, unguarded exported mutators and unguarded constructors.
7. **Cross-process proof:** test independent Node processes sharing one coordinator DB, direct adapter calls, concurrent freeze attempts, detached async work, process crash with retained leases and no automatic lease deletion.
8. **Only then resume .36 supervisor implementation planning:** map the fully integrated writer inventory to service identity, Job Object, launch gate, process incarnation, delegated-writer inventory and protected-store ACLs.

Every implementation slice must be separately reviewed and tested on the exact main SHA. Do not combine application adapter integration and Windows service installation into one change.

## 8. Acceptance criteria for closing .36-B

The design/audit milestone may be considered closed only when all of the following are recorded:

- [ ] Every protected database, filesystem object root and external write target has an owner and path/identity inventory.
- [ ] Every exported mutating method and constructor side effect is mapped to a participant or explicitly excluded with evidence.
- [ ] Every logical multi-step operation has one top-level operation scope and a documented nested participant set.
- [ ] The current participant manifest is reconciled to real source call sites; no missing, unused or misleading participant remains.
- [ ] Every direct adapter invocation has a defined fail-closed behavior.
- [ ] Every background/detached callback and external provider request has an explicit awaited-lifetime rule.
- [ ] The read-only diagnostic's boolean contract is explicitly marked legacy and a capability migration design is approved.
- [ ] Repository process-launch findings are separated from Windows-host-only observations.
- [ ] Residual risks and unverified assumptions are listed; no source search is described as proof of deployed process absence.
- [ ] The .31b design is cross-referenced rather than duplicated, and .36 supervisor requirements remain a separate OS boundary.

Closing this design/audit document does not close adapter implementation, supervisor implementation, Windows integration tests, takeover operations or production release gates.

## 9. Explicit non-goals and invariants

This slice does not:

- modify Worker, XOSOMB, adapter, coordinator or diagnostic runtime code;
- install/register/start/stop/reconfigure a Windows service;
- create/configure a Job Object or terminate a process;
- change NTFS ACLs, service accounts, protected-store paths or firewall rules;
- issue or verify a production termination attestation;
- perform a freeze, delete a lease, mutate schema, restore a database or copy production evidence;
- reopen coordinator mode to `OPEN`, initiate recovery takeover or activate capture/scheduler;
- authorize production deployment.

Preserve all existing leases, receipts, manifests, audit/archive records, immutable evidence objects and recovery candidate data. Never infer stale ownership from PID absence, timeout or heartbeat alone. Never turn an incomplete fencing result into success.

**Disposition:** .36-B records the source-level integration gaps and reconciles them to the existing .31b design. It is a design/source-audit artifact only. Adapter/runtime implementation requires a separate explicit approval and its own implementation slice. Production remains **BLOCKED**.


## 8. Current-main implementation reconciliation — 2026-12-24

This addendum supersedes the coordinator-integration status in the historical source baseline above. It does not change the original audit's process-topology finding.

### 8.1 Coordinator integration now present in source

The current main source has moved beyond the original .36-B observation that protected entry points did not call the coordinator:

- LotteryEvidenceCaptureWorker.ts (blob 9be0ae1556ba91398b7f4ffc8ff75f482180ac45) wraps direct capture in lottery-worker.capture plus capture.worker.direct; checkpoint recovery has its own checkpoint.recovery operation.
- LotteryEvidenceCaptureWorkerRuntime.ts (blob b3d75a50c1c76715b5ad03d737d39a714395eb0c) requires the canonical dependency and wraps runtime capture in lottery-worker.runtime-capture plus capture.worker.runtime, before generation-pinned Worker execution.
- XosombCaptureExecutionWorker.ts (blob 993e53f8b7cf6083b748894c356dbabce82e6959) wraps the complete XOSOMB execution in xosomb.capture plus capture.xosomb.direct.
- src/features/mystic-number-lab/ingestion/xosomb/XosombCaptureExecutionAdapter.ts (blob 82d0561e7cb2c628fd7c83ed78a1240226000378) requires the canonical coordinator, rejects execution outside the owning XOSOMB operation, and nests immutable publication in object.publish.
- LotteryEvidenceCaptureQuiescenceSourceCoverage.test.ts (blob 08bd742a86c92e7e7640a09c7a586a1889206702) contains source-symbol ownership maps for all 29 participant IDs and eight operation policies.

These facts are source observations at the current main revision. The current turn did not execute the TypeScript tests or full MysticOS gates; no new TypeScript gate PASS is claimed.

### 8.2 Production process composition remains absent

The coordinator integration above is library/runtime code, not a production process boundary:

- openLotteryEvidenceCaptureQuiescenceHost() explicitly opens only the control-plane database; its documented behavior constructs no evidence adapters and registers no route, scheduler or worker.
- The current repository search locates Worker construction in the runtime factory, tests and process fixtures; it does not establish an application-owned production composition root that constructs the real persistence adapters, Worker/WorkerRuntime and XOSOMB Worker together.
- The production XOSOMB adapter is a dependency-injected class. No production callsite constructing the adapter and its owning Worker was established by the bounded repository search.
- WindowsSupervisorServiceHost.ServiceMain() performs prior-session recovery and creates a new WindowsJobSession; it does not call the launch API, start a Node process or expose a broker. Its Job Object remains empty until an approved launch path is implemented.

This is a bounded GitHub source finding, not proof that an external or manually launched M1 process does not exist.

### 8.3 Consequence for the next P1-A2 increment

Do not infer a worker executable from LotteryEvidenceCaptureWorker or XosombCaptureExecutionWorker: they are TypeScript classes executed in-process, not executable images. Do not create a generic pipe endpoint that accepts arbitrary paths or command lines. A controlled launch broker requires, before implementation can be accepted:

1. one production composition/entrypoint that constructs the canonical coordinator before protected adapters and owns the actual writer runtime;
2. an explicit worker process identity distinct from the supervisor signing/authority boundary, or a reviewed restricted-token design;
3. the exact executable identity (path plus file identity/hash/signature policy) and a closed argument/environment/scope contract;
4. the actual coordinator caller token SID and pipe ACL policy;
5. a deployment-owned configuration and key-provisioning contract, with missing or mismatched values failing closed.

The current source does not establish items 1–4. The dedicated supervisor virtual account approval does not determine the coordinator/worker identity or client SID. No values are to be guessed.

**Disposition:** application-level coordinator wrappers are now present in source; production process composition, controlled launch broker, SCM service integration, signed evidence and complete delegated-writer fencing remain open. P1-A2 and P1 remain OPEN / NOT PASS; production remains BLOCKED. No M1 service, process, ACL, registry or runtime configuration was changed.


## 9. Current-main production Node composition and broker disposition — 2026-12-24

The prior Section 8 finding that production composition was absent is superseded by the new source files:

- \`LotteryEvidenceCaptureProductionHost.ts\` creates the canonical host dependencies and composes the existing Lottery and XOSOMB Workers in one headless Node process.
- \`LotteryEvidenceCaptureSupervisorEntryPoint.ts\` defines a fixed JSON-lines v1 command boundary over inherited stdin/stdout.
- \`lottery-capture-worker.vite.config.mjs\` and the package script define the Node 24 ESM bundle.

This closes the source-level "no production composition/entrypoint" gap. It does not close the native process broker. The SCM service still creates an empty Job Object and does not create/authenticate a named pipe, verify a signed launch profile, connect child standard handles or launch Node under a separate worker token.

The broker contract is now fixed in [P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md](./P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md). The implementation is blocked on explicit client SID and worker token/SID provider, approved executable/bundle/config hashes, and a Data Root writer-access policy. The current approved \`NT SERVICE\\MysticOSSupervisor\` is only the supervisor identity; it does not authorize Node to run under that same token. No SID/ACE, executable digest or command path has been invented.

The Node source/tests and bundle have not yet passed local M1 gates in this milestone. No service, pipe listener, account, ACL, registry, process or live capture was provisioned or activated. **P1-A2 remains OPEN / NOT PASS; P1 remains OPEN / NOT PASS; production remains BLOCKED.**
