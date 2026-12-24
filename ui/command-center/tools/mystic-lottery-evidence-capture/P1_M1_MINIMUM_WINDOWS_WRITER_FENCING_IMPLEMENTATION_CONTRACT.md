# P1 — M1 Minimum Windows Writer-Fencing Implementation Contract

**Status: IMPLEMENTATION CONTRACT APPROVED FOR SOURCE WORK; WINDOWS RUNTIME NOT IMPLEMENTED**  
**Target:** Machine 1, Windows 10 Pro x64, build 19045  
**Protected Data Root:** `F:\\MysticOS-Data\\capture`  
**Repository baseline:** `main` at `49eedfe2461033aad165e7d4a17418cee00be5a8`  
**Parent design:** `P5_DO_3c_36_WINDOWS_SUPERVISOR_FENCING_DESIGN.md`  
**Source reconciliation:** `P5_DO_3c_36B_SOURCE_LEVEL_WRITER_PROCESS_OWNERSHIP_RECONCILIATION.md`  
**Production:** BLOCKED; no live capture, scheduler, endpoint or research ingestion.

## 1. Decision and scope

The operator has confirmed that UltraViewer is optional and is not required during MysticOS evidence-store write windows. Adopt an **operational exclusion** for UltraViewer; do not build a compatibility or coordination integration for it.

Implement the smallest coherent P1 slice in this order:

1. **P1-A — MysticOS Windows Supervisor:** dedicated service identity, controlled worker launch, one supervisor-owned Job Object per process incarnation, durable incarnation records, no-breakaway policy and fail-closed termination evidence.
2. **P1-B — UltraViewer exclusion:** before a protected write/freeze window, exclude the UltraViewer service and all processes it has launched; refuse the window if service/process exclusion cannot be established and maintained.
3. **P1-C — Coordinator gate:** integrate a typed OS-fencing result into the existing quiescence freeze path. A coordinator freeze capability must not be issued until application leases have drained and the supervisor has returned a valid, request-bound fencing result.

This contract does not authorize stopping, disabling, reconfiguring or uninstalling UltraViewer or any Windows service on M1. Those are separate host operations requiring explicit authorization. No service, process, ACL, registry, task, firewall or storage changes are part of this documentation milestone.

## 2. Current source and host facts that constrain implementation

- The quiescence coordinator already has durable `OPEN / FREEZING / FROZEN / RECOVERY_REQUIRED` modes, operation leases, epochs and opaque freeze capabilities. Its current primitive is not proof that OS processes or delegated writers are fenced.
- The participant manifest contains 29 application participants and 8 operation kinds. The exact source audit found that the coordinator primitive is isolated: protected writer call sites and production composition are not yet wired to it.
- M1's selected Data Root ACL has explicit FullControl entries for `SYSTEM`, `BUILTIN\\Administrators` and `ADMIN\\Admin`. The ACL is protected from inheritance. This does not distinguish one LocalSystem service from another.
- The M1 snapshot reported 174 LocalSystem services in total, 62 running across 56 process IDs, and 35 direct child processes across 12 parent process IDs. This is a point-in-time census, not a complete descendant or handle inventory.
- `UltraViewService` was observed Running, Automatic and configured as LocalSystem. Its service binary and one child binary had valid Authenticode signatures; two other observed child processes did not have resolved executable paths. Signature validity is not a fencing or access-control guarantee.
- The M1 offline backup and isolated restore drill passed within their recorded test boundary. They do not provide process fencing evidence.

These facts are not to be re-collected as scattered inventories. The implementation must consume a single versioned host-writer policy and produce one consolidated, reproducible Windows integration evidence bundle.

## 3. Threat model and explicit trust boundary

The same-host design assumes the Windows kernel, the supervisor service identity, the supervisor binary/configuration and the host administrator boundary are trusted. It does **not** claim protection against a compromised kernel, hostile local administrator, compromised supervisor, stolen supervisor signing key or arbitrary hostile LocalSystem process.

All LocalSystem processes share a powerful host security boundary. The current Data Root explicitly grants SYSTEM FullControl; a Job Object around MysticOS workers cannot contain unrelated SCM services, and a filesystem ACL cannot distinguish two processes that present the same LocalSystem identity.

Therefore:

- MysticOS-owned writer processes must be controlled by P1-A.
- UltraViewer must be operationally excluded under P1-B.
- Other Windows/third-party LocalSystem services remain part of the trusted-host boundary for this minimum same-host profile; this is an explicit residual assumption, **not evidence that those services are harmless or unable to write**.
- If the required security claim includes preventing an arbitrary or compromised non-MysticOS LocalSystem process from writing the Data Root, the same-host profile cannot pass. Move the protected stores and writer supervisor into a separately controlled VM/host/security boundary and reassess host-level access to its backing storage. Do not claim that a DACL or Job Object alone solves this.

The operator's decision that UltraViewer is optional authorizes excluding it from the intended runtime design; it does not authorize host changes or erase the LocalSystem trust-boundary limitation.

## 4. P1-A — MysticOS Windows Supervisor

### 4.1 Service and identity

- Run the supervisor as a dedicated Windows service with a dedicated least-privilege service identity; do not run the MysticOS coordinator/worker service as LocalSystem.
- Keep the supervisor signing key outside the worker/coordinator identity and outside the protected SQLite databases. Key provisioning/custody is a separate approved deployment task; this contract does not generate or install a key.
- The supervisor is the sole authority for worker process creation, launch-generation assignment, Job Object ownership, launch-gate closure and OS termination evidence.
- No worker may self-register as contained or supply its own successful termination assertion.

### 4.2 Process incarnation

Each admitted writer process record must bind:

- stable host ID and Windows boot-session identity;
- PID as a diagnostic locator only;
- creation time read through the retained process handle using `GetProcessTimes`;
- supervisor-generated process-instance UUID and monotonically increasing launch generation;
- service identity/configuration revision;
- Job Object identity and containment-policy fingerprint;
- exact protected store/write-scope IDs;
- parent/child launch records and the supervisor's retained process handles.

Never reopen by PID and assume the new handle represents the old incarnation. PID reuse, process name, image path, SCM state and process count are not authoritative identity.

### 4.3 Controlled launch and Job Object

- Create/configure the Job Object before launching a writer.
- Create writer processes suspended, assign them to the Job Object, verify assignment and handle-derived identity, persist admission evidence, then resume the primary thread.
- Reject and terminate/wait any launch that cannot be assigned and verified before it becomes runnable.
- Do not permit `JOB_OBJECT_LIMIT_BREAKAWAY_OK` or `JOB_OBJECT_LIMIT_SILENT_BREAKAWAY_OK`.
- Use a supervisor-owned launch broker and one serialized launch gate for every supported child-creation path.
- Keep the Job Object handle private; prohibit inheritance/duplication to workers and unknown processes. Configure kill-on-job-close only with a verified handle-lifetime policy.
- Close the launch gate atomically before fencing. Drain every in-flight launch/dispatch request to a known terminal result before terminating the Job Object.
- Explicitly reject or separately fence launch paths outside the Job Object, including SCM, Task Scheduler, WMI, COM/RPC, external brokers, remote workers and duplicated file/database handles. An unaccounted path means fencing is incomplete.

### 4.4 Fencing result

The supervisor may produce `FENCED_COMPLETE` only after it has:

1. matched the exact old process incarnation to its durable launch record;
2. closed writer admission and every launch/dispatch path for that incarnation;
3. resolved all in-flight launches;
4. terminated the exact Job Object and observed termination through retained process handles/job completion;
5. reconciled all admitted descendants and delegated-writer records;
6. verified the protected-store writer policy and the required external exclusions;
7. durably retained and hashed the evidence bundle; and
8. signed a canonical attestation binding the exact coordinator database identity, freeze ID/epoch, old incarnation, launch generation, Job Object, writer scope, manifest digest, lease inventory digest/count, new coordinator challenge and evidence digest.

Any mismatch, access-denied result, unsupported path, residual process, unknown handle holder, incomplete inventory, timeout or evidence-persistence failure returns `FENCING_INCOMPLETE`. It must not issue a success attestation or allow takeover.

## 5. P1-B — UltraViewer operational exclusion

UltraViewer is not a MysticOS dependency and will not be supported during a protected writer/freeze window.

Before the window can be admitted:

1. Resolve the configured `UltraViewService` identity and exact service process incarnation from SCM plus retained process handles; do not rely on a PID-only lookup.
2. Request service stop through the approved operator/service-control procedure.
3. Verify the service process has terminated, then enumerate and account for every process it launched, including descendants whose image path was unavailable in the earlier snapshot.
4. Verify those process handles are signaled and that no associated protected-store handles or delegated work remain.
5. Establish an enforceable no-restart/no-relaunch exclusion for the entire protected window. A one-time STOPPED observation is insufficient. If the host cannot prevent or reliably detect a restart before it can write, refuse the protected window.
6. Revalidate the exclusion at the end of the window. Restarting UltraViewer, if desired, is an operator action only after the protected window has ended and coordinator admission has safely returned to its normal authorized state.

The exclusion mechanism (for example, a temporary service-start admission control) must be reviewed and explicitly authorized before any M1 change. Do not silently change the service startup type, service DACL, recovery actions, registry or installed binaries. Do not uninstall UltraViewer.

No successful P1-B result may be inferred from service STOPPED alone, absence of the original PID, valid Authenticode signatures, a timeout or a process-name search.

## 6. P1-C — Quiescence Coordinator integration

Keep the existing SQLite coordinator and its participant manifest; do not create a parallel coordinator or rewrite the lease model.

Add a typed supervisor port and a fail-closed integration point to the existing freeze path:

- Freeze request carries the exact coordinator database identity, freeze ID/epoch, mode, old owner incarnation, participant-manifest digest, active lease snapshot digest/count, protected-store scope and a one-time new-owner challenge.
- Coordinator first closes application admission and drains its own operation leases using the existing durable state machine.
- Only after lease drain does it request OS fencing from the supervisor.
- The supervisor response is verified against the exact request, trusted authority, signature, evidence digest, old incarnation, Job Object/launch generation and writer policy.
- The coordinator may issue its opaque freeze capability only after both application lease drain and verified `FENCED_COMPLETE`.
- Any refusal, timeout, missing supervisor, invalid signature, stale challenge, UltraViewer reappearance or policy mismatch leaves the coordinator fail-closed in `RECOVERY_REQUIRED`; it must not manufacture a capability.
- The supervisor must never mutate coordinator state, delete/reassign leases, change epochs, reconcile receipts, or authorize `RECOVERY_REQUIRED → OPEN`. Existing coordinator compare-and-swap and signed stale-owner reconciliation remain the only state-transition authority.
- Recovery after supervisor crash requires fresh independent evidence; absence of a response is never success.

The integration must preserve schema-v3 data and existing lease/receipt records. Any schema change requires a separately reviewed additive migration and preservation tests.

## 7. Required implementation and test sequence

| Slice | Deliverable                                                                                         | Required targeted evidence                                                                                                              | Gate                           |
| ----- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| P1-A1 | Typed supervisor protocol, canonical request/attestation schema, strict verifier                    | malformed/mismatched request, signature, digest, challenge replay and fail-closed tests                                                 | Contract/unit PASS             |
| P1-A2 | Windows service host, durable incarnation registry, controlled launch broker and Job Object adapter | real Windows suspended launch, assignment failure, no-breakaway, PID reuse, child inheritance, launch/close race, handle-lifetime tests | Windows integration PASS       |
| P1-A3 | Durable fence evidence and crash recovery                                                           | supervisor crash at each protocol phase; no false success; evidence replay/reconstruction tests                                         | Windows integration PASS       |
| P1-B1 | UltraViewer exclusion adapter/runbook                                                               | stop + descendant/handle reconciliation + enforced no-restart window + restart only after close                                         | M1 witnessed PASS              |
| P1-C1 | Coordinator freeze hook and typed capability gate                                                   | lease drain precedes OS fence; no capability on refusal; state/lease preservation; two-takeover race                                    | Targeted unit/integration PASS |
| P1-C2 | End-to-end M1 acceptance                                                                            | real coordinator + supervisor + actual Windows service identity + Job Object + UltraViewer exclusion + stale writer attempt             | M1 witnessed PASS              |

Do not split this into additional micro-inventory stages. Each slice must close its complete boundary before moving to the next.

### Mandatory Windows acceptance scenarios

- A retained process handle proves exact process creation identity; PID reuse cannot substitute another process.
- A suspended worker is assigned and verified before it can run; assignment failure leaves no runnable uncontained worker.
- Supported child processes inherit the Job Object; breakaway attempts fail.
- Launch racing with admission closure cannot produce an unaccounted process.
- Job Object termination is observed through handles/completion before a signed success result.
- UltraViewer service, descendants, handles and relaunch path are excluded for the whole window.
- Access denied, unknown process, unsupported broker, unknown handle, timeout, supervisor crash and invalid evidence all fail closed.
- The coordinator refuses a freeze capability when the supervisor is absent or returns anything other than a valid request-bound `FENCED_COMPLETE`.
- A stale writer cannot mutate any protected database/object path after takeover is considered.
- A failed attempt preserves coordinator state, epoch, leases and receipts exactly.

Mocks and synthetic signatures may test the protocol verifier, but cannot close the Windows or M1 gates. The final acceptance must run on the actual M1 Windows 10 Pro build 19045 environment and the intended service-account/ACL configuration.

## 8. Acceptance status and non-goals

**P1 is not PASS by creation of this contract.** PASS requires P1-A, P1-B and P1-C evidence above, including witnessed M1 Windows integration. The minimum same-host profile retains the explicit trusted-LocalSystem/administrator assumption in Section 3.

Out of scope for this contract: stopping or reconfiguring services, changing ACLs, installing a service, provisioning signing keys, enabling live capture/scheduler/endpoint/research ingestion, production composition activation, filesystem durability remediation, cloud archive setup or production approval.

**Current disposition:** implementation contract established; runtime implementation and Windows evidence remain OPEN. Production readiness remains BLOCKED.

## 9. P1-A1 source implementation — 2026-12-24

Added the platform-neutral protocol boundary:

- `WindowsSupervisorWriterFenceProtocol.ts`
- `WindowsSupervisorWriterFenceProtocol.test.ts`

The request schema binds the coordinator database identity, freeze ID/epoch and FREEZING mode, participant-manifest and lease-inventory digests, zero active-lease count, old process incarnation (including decimal handle-derived Windows FILETIME), new coordinator identity and 32-byte one-time challenge, complete delegated-writer scope IDs/inventory digest, and protected-store identity digest.

The success attestation schema binds the exact canonical request and SHA-256 request digest; supervisor host/boot identity; Job Object and launch-gate generations; containment-policy and admitted/terminated process inventory digests; a FENCED result for every required delegated-writer scope; ordered termination timestamps; and the evidence bundle reference/digest. The verifier requires a trusted Ed25519 authority/key ID and matching SHA-256 SPKI fingerprint. It rejects refusal responses, schema extensions/malformed values, non-zero active lease counts, request/challenge mismatches, incomplete writer-scope results, digest/fingerprint mismatches and invalid signatures. The returned verified payload is detached from the input object and frozen.

**Focused tests authored:** 10 cases. They have not yet been executed on M1; no test PASS is claimed by this source update.

**Critical integration boundary:** the current `LotteryEvidenceCaptureQuiescenceCoordinator.waitForDrain()` implementation changes `FREEZING → FROZEN` and issues its capability as soon as the active lease count reaches zero. This new verifier is not called by that method. Until P1-C changes this control flow, the existing FROZEN capability is only the application-lease drain result and is **not** OS process/delegated-writer fencing evidence. Do not use it as proof of P1.

No Windows service, Job Object, process, ACL, registry, task, firewall, Data Root or runtime composition was changed. P1-A2/A3, P1-B and P1-C remain open. Production readiness remains BLOCKED.


## 10. P1-A2 native Job Object adapter — source slice (2026-12-24)

Added an isolated Windows-native .NET 8 x64 helper project at `windows-supervisor/`:

- `MysticOS.WindowsSupervisor.csproj`
- `WindowsJobSession.cs`
- `Program.cs`

The initial adapter creates a private Job Object with `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` and does not enable either breakaway flag. It serializes launch and gate closure under one lock; creates workers suspended with handle inheritance disabled; assigns the process to the Job Object; captures creation FILETIME from the retained process handle; and only then resumes the primary thread. Assignment/identity/resume failures terminate the still-suspended or contained process and return failure. Fence observation closes admission, terminates the Job Object when it is not already signaled, waits for Job Object completion and checks every retained process handle.

The explicit `--windows-job-smoke` mode is a host-only integration probe; it is never run as part of normal application startup. No NuGet dependencies, Windows service installation, service-control operation, ACL change, registry change or runtime activation is included.

**This is an A2 foundation slice, not completion of P1-A2.** It does not yet provide the durable incarnation registry, a production service host, a signed evidence bundle, child/delegated writer reconciliation, launch-broker IPC, restart/crash recovery or the full required Windows acceptance matrix. The smoke probe has not yet been built or run on M1. Treat all host behavior as UNVERIFIED until the M1 build and explicit smoke run succeed. P1 remains OPEN / NOT PASS; production remains BLOCKED.


## 11. P1-A2 durable process-incarnation registry — source slice (2026-12-24)

Added `windows-supervisor/WindowsProcessIncarnationRegistry.cs` and connected it to `WindowsJobSession`.

- The append-only JSONL journal uses monotonic sequence numbers and a SHA-256 hash chain; reopening verifies the complete journal and rejects truncated, malformed, unknown or discontinuous records.
- The journal host ID is derived from read-only Windows `MachineGuid`; the raw value is not persisted. Boot-session identity is derived from `GetTickCount64` and a rounded UTC boot-time estimate. A changed identity is recorded as a new boot-session event.
- Every supervisor open receives a new instance UUID. Launch generations are reserved and flushed before process creation. Process admission is flushed after Job Object assignment and handle-derived creation FILETIME capture, but before `ResumeThread`.
- Launch-abort records are written after termination is observed. A `job-fenced` record is written only after Job Object completion and all retained process handles are signaled.
- The smoke mode reopens the journal and checks host/boot identity, supervisor-instance change, launch generation, admission and fence records.

**Durability boundary:** the journal path is explicit and must be absolute; its parent directory must already exist. No production path, ACL or service identity is selected. `Flush(true)` is not proof of NTFS directory-entry or host-power-loss durability. Boot identity uses a rounded UTC estimate and may conservatively fail closed after a material clock adjustment.

**Verification pending:** the updated project has not yet been rebuilt or smoke-tested on M1. This is a source implementation slice only, not the complete P1-A2 service host/broker/recovery implementation. P1 remains OPEN / NOT PASS; production remains BLOCKED.


## 12. P1-A2 Job Object policy and child-inheritance probes — source slice (2026-12-24)

Extended the explicit Windows smoke mode to query the configured Job Object limit flags, verify kill-on-job-close and the absence of both breakaway flags, launch a contained process that creates a child, verify both processes report Job membership, and require a direct `CREATE_BREAKAWAY_FROM_JOB` attempt to be denied. The admitted worker is awaited through its retained process handle before fence observation.

**M1 verification pending:** source is committed; no PASS is claimed for the new no-breakaway/child-inheritance checks until the updated Release build and Windows smoke run succeed on M1. No Windows service or host configuration was changed.


## 13. P1-A2 M1 acceptance result — Job Object containment probe (2026-12-24)

The operator ran the updated Release build and `--windows-job-smoke` on M1 (Windows 10 Pro x64). Reported result: build PASS with zero warnings/errors; Job Object assignment, suspended launch, no-breakaway policy, child inheritance, launch-gate closure, Job Object termination observation, retained process identity and incarnation-registry durability all PASS.

This closes the M1 verification of the durable incarnation-registry and Job Object containment-probe source slices. It does **not** satisfy the full P1-A2 contract. Production service hosting, launch-broker IPC, full failure/race/handle-lifetime acceptance, durable crash recovery/reconstruction, signed fence evidence and delegated-writer reconciliation remain unimplemented or unverified. P1 remains OPEN / NOT PASS; production remains BLOCKED.


## 14. P1-A2 dedicated Windows service-host source slice — 2026-12-24

The operator approved the dedicated virtual service account identity `NT SERVICE\\MysticOSSupervisor` for the supervisor host. Added `WindowsSupervisorServiceHost.cs` and a `--service` entry mode in `Program.cs`.

The host registers with the Windows Service Control Manager, validates that its effective account name is exactly the dedicated virtual service account, requires the pre-provisioned journal directory under `%ProgramData%\\MysticOS\\Supervisor` to exist and not be a reparse point, opens the durable incarnation registry, creates and verifies its private no-breakaway Job Object, and reports SCM lifecycle states. On STOP/SHUTDOWN it closes launch admission, terminates the owned Job Object, waits for completion/retained process handles through the existing adapter, and records the fence observation. Startup fails closed if identity, journal path, registry or Job Object policy validation fails.

**Deployment boundary:** this is source only. No Windows service was created, installed, started, stopped or reconfigured. No virtual account, service SID type, ProgramData directory, ACL, registry, signing key or runtime configuration was provisioned. The service host deliberately refuses to create its journal directory; deployment must separately provision and review its ownership/ACL before installation.

**Remaining P1-A2 work:** authenticated launch-broker IPC and a reviewed coordinator client identity are not implemented. No production worker allowlist or launch policy exists, so this host currently owns an empty Job Object session and cannot admit production workers. Broker authorization must not be guessed from the service account decision; it requires the exact coordinator/client SID and a bounded executable/scope policy. Crash recovery, signed fence evidence, child/delegated-writer reconciliation and the full Windows acceptance matrix also remain open.

M1 verification (operator-supplied, 2026-12-24): the .NET Release build including this service-host source succeeded with 0 warnings and 0 errors. The existing `--windows-job-smoke` regression also passed Job Object assignment, suspended launch, no-breakaway policy, child inheritance, launch-gate closure, termination observation, retained process identity and incarnation-registry reopen/durability checks. This did **not** invoke `--service` through the Windows Service Control Manager: SCM dispatcher registration, runtime validation of the dedicated virtual account, the ProgramData journal deployment path, and SCM STOP/SHUTDOWN callbacks remain unverified. No service was installed, configured, started, stopped or reconfigured; no service account, ProgramData directory, ACL or registry setting was changed. **P1-A2 remains OPEN / NOT PASS; P1 remains OPEN / NOT PASS; production remains BLOCKED.**


## 15. Source process-topology reconciliation before launch-broker implementation — 2026-12-24

The source findings in `P5_DO_3c_36B_SOURCE_LEVEL_WRITER_PROCESS_OWNERSHIP_RECONCILIATION.md` (Section 6.1) are decisive for the next implementation boundary: `LotteryEvidenceCaptureWorker` and `XosombCaptureExecutionWorker` execute their injected adapters in-process; the child-process use visible in this feature area is test-fixture/crash-recovery coverage; and no production capture-process launcher or service runtime composition root is established in the reviewed repository source. This is a repository-source finding only; it does not prove that no external wrapper or deployed process exists on M1.

Consequently, the current SCM host creates a Job Object but does not yet launch or contain the existing Node coordinator/runtime. The TypeScript Worker class names do not identify a worker executable. Do not implement a generic launch broker or invent an executable allowlist from those class names. First establish the production writer process topology and a concrete executable entrypoint/composition root. Then bind broker authorization to the actual coordinator caller token SID and an explicitly reviewed executable, file-identity and argument/scope policy. The coordinator SID is a Windows token property and cannot be derived from repository source or inferred from the supervisor service account.

No service/runtime/ACL/registry configuration was changed by this source reconciliation. **P1-A2 remains OPEN / NOT PASS; P1 remains OPEN / NOT PASS; production remains BLOCKED.**

## 16. P1-A2 named Job Object crash-recovery source slice — 2026-12-24

The supervisor Job Object now has a deterministic, host/session-bound kernel name (Local\MysticOSSupervisor.Job.<host-id>.<session-id>). The journal records a reservation before CreateJobObjectW, records the configured Job Object policy before any worker can be admitted, and records explicit reservation-abort, crash-recovery or recovery-blocked outcomes. Startup reconstructs unresolved Job Object sessions and performs this recovery before creating a new session. A legacy unresolved session without a recorded object name is deliberately blocked rather than guessed.

Recovery is based on the Windows handle-lifetime contract, not an assumption that a named Job Object is always reopenable after the owner exits. If the named object remains openable, the supervisor verifies the recorded kill-on-close/no-breakaway policy, terminates the abandoned Job Object and waits for its signaled completion. If the name is absent after the owner exits, recovery reconstructs every admitted PID plus handle-derived creation FILETIME from the hash-chained journal, reopens each process incarnation, and requires that it is absent, has a different creation identity, or is signaled before recording recovery. JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE closes the membership boundary when the last Job Object handle is closed; Windows documents that closing the last handle terminates the associated processes and destroys the object. The code therefore never treats a missing name alone as sufficient process evidence. The crash-recovery journal event also stores the exact admitted process snapshots whose identities were checked. See Microsoft's [Job Objects documentation](https://learn.microsoft.com/windows/win32/procthread/job-objects) and [CreateJobObject remarks](https://learn.microsoft.com/windows/win32/api/jobapi2/nf-jobapi2-createjobobjectw).

The Windows --windows-job-smoke mode now starts a separate owner process, launches a worker into its named Job Object, lets the owner exit without disposing managed objects, then reopens the journal and exercises abandoned-session recovery. It requires the admitted process incarnation to be terminated and the journal to contain no unresolved Job Object session. The service host invokes the same recovery routine before opening its new session.

**M1 verification (operator-supplied, 2026-12-24):** the updated Release build succeeded with 0 warnings and 0 errors. All existing smoke markers passed: Job Object assignment, suspended launch, no-breakaway policy, child inheritance, launch-gate closure, termination observation, process handle identity and incarnation-registry durability. The new `WINDOWS_JOB_CRASH_RECOVERY=PASS` marker also passed. This verifies the named-Job crash-recovery probe on the operator's M1 Windows 10 Pro environment. It does not exercise the full service through SCM. No Windows service was installed, configured, started, stopped or reconfigured; no service account, ProgramData directory, ACL, registry or production runtime setting was changed.

**Scope boundary:** this recovery covers processes admitted through this supervisor-owned Job Object and identities durably recorded before worker resume. It does not establish complete delegated-writer inventory, external broker/SCM/WMI/COM/task fencing, signed fencing evidence, SCM integration or coordinator freeze gating. **P1-A2 remains OPEN / NOT PASS; P1 remains OPEN / NOT PASS; production remains BLOCKED.**


## 17. Current-main application/process boundary reconciliation — 2026-12-24

The current source now has coordinator scopes around LotteryEvidenceCaptureWorker.capture(), LotteryEvidenceCaptureWorkerRuntime.capture(), XosombCaptureExecutionWorker.execute() and nested XOSOMB immutable publication. The source-coverage test maps the 29 participant IDs and eight operation policies. This corrects the earlier historical statements that those protected entry points had no coordinator integration. This source update does not claim a fresh TypeScript test/gate run.

The missing P1-A2 boundary is now narrower and explicit: no production composition root in the reviewed repository constructs the real persistence adapters and Worker/WorkerRuntime/XOSOMB Worker as one host-owned runtime. openLotteryEvidenceCaptureQuiescenceHost() is documented as control-plane-only and registers no route, scheduler or Worker. The native Windows service host currently performs crash recovery and creates its Job Object but does not launch Node or host the coordinator. The new M1 crash-recovery smoke verifies only the native Job Object process slice; it does not contain the MysticOS writer runtime.

A controlled launch broker must not be implemented as an arbitrary executable/command-line relay. Its accepted request must map to a concrete source-owned production entrypoint, exact executable file identity, bounded arguments/environment and writer scope, authenticated coordinator client token SID, and separately reviewed worker identity/restricted-token boundary. Those inputs are not established by the current repository source or by the approved supervisor service account. No SID, executable path, worker identity or command line is inferred here.

**Next dependency:** define and approve the non-activated production writer composition/entrypoint and its process identity contract. Only after that source boundary exists can the launch broker and service-to-coordinator IPC be implemented without inventing an allowlist. No route, scheduler, live capture, service installation, M1 configuration, ACL, registry or runtime activation is part of this source reconciliation. **P1-A2 remains OPEN / NOT PASS; P1 remains OPEN / NOT PASS; production remains BLOCKED.**


## 18. P1-A2 Node production composition and broker contract — 2026-12-24

A minimum non-activated Node composition now exists on main:

- one process composes \`LotteryEvidenceCaptureWorker\` and \`XosombCaptureExecutionWorker\`;
- both share the canonical coordinator, SQLite attempt ledger, append-only audit sink and immutable object store;
- \`LotteryEvidenceCaptureSupervisorEntryPoint.ts\` provides strict JSON-lines v1 over inherited stdin/stdout;
- \`npm run build:lottery-capture-worker\` builds the fixed Node 24 ESM worker bundle.

The composition intentionally leaves pointer-based generation refresh, checkpoint signing and independent-anchor advancement disabled because the trusted recovery pointer, archive/key material and external anchor provider are not included in this minimal source profile. It does not create directories, start capture automatically, register routes/schedulers or modify the Data Root.

The exact request envelopes, configuration schema, launch profile, named-pipe admission sequence and stop/drain protocol are specified in [P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md](./P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md).

**Native broker remains OPEN:** the current SCM service still owns an empty Job Object. It does not yet authenticate named-pipe clients, verify the fixed Node/bundle/config release identities, pipe stdin/stdout to the child or launch under a separate worker token. The supervisor identity \`NT SERVICE\\MysticOSSupervisor\` is not the worker identity. The client SID, worker SID/token provider and Data Root writer ACE have not been approved/provisioned. The existing \`CreateProcessW\` path uses the supervisor token and is not accepted as the final trust boundary.

No service installation, token/account provisioning, ACL, registry, pipe listener, process or runtime configuration was changed. The new TypeScript sources and tests have not yet passed local M1 Prettier/ESLint/TypeScript/Vitest and bundle gates in this milestone. **P1-A2 remains OPEN / NOT PASS; P1 remains OPEN / NOT PASS; production remains BLOCKED.**
