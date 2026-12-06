# P5.DO.3c.36 — Windows Supervisor Process-Fencing Design

**Status: DESIGN ONLY — NO SUPERVISOR, FENCING, OR TAKEOVER RUNTIME IMPLEMENTED**  
**Baseline:** 99498bd46ea3e8061f389ee022cb740be4763616  
**Depends on:** .33 signed stale-owner reconciliation; .34 stale freeze-owner takeover design; .35 additive schema-v3 preservation migration  
**Implementation scope:** Windows process-incarnation identity, process-tree containment, termination/fencing evidence, and supervisor attestation contract  
**Production:** BLOCKED

## 1. Objective

Define a Windows-specific, testable contract by which an independently trusted supervisor can establish that the exact process incarnation which owned a persisted quiescence freeze, and every process or delegated execution path capable of writing to protected evidence stores, can no longer write.

This document is a design gate only. It does not implement a Windows service, install or configure a Job Object, terminate or inspect production processes, provision signing keys, issue attestations, transfer freeze ownership, reconcile leases, or reopen admission.

The design must not confuse any of the following with proof of termination:

- a PID lookup, PID absence, PID reuse, process name, executable path, or SCM service state;
- a timeout, missed heartbeat, failed health probe, host unreachability, or operator assertion;
- a process exit code supplied by the caller;
- a Job Object membership snapshot without a complete containment and launch-control contract;
- a successful service stop request or an SCM STOPPED observation by itself.

## 2. Threat model and safety boundary

The protected outcome is prevention of further mutation by the old freeze owner and every writer it could have delegated. The principal hazard is split brain: a suspended, partitioned, delayed, or partially failed process may remain capable of writing even when a replacement coordinator is ready to run.

The supervisor is a separate trust domain from the coordinator process and its SQLite database. Its evidence must be produced from OS-backed handles and a controlled process-launch boundary, then signed by a key whose private material is not available to the coordinator or the protected evidence-store process.

The design assumes the Windows kernel and configured supervisor host are trusted. It does not claim to survive a compromised kernel, administrator-level hostile actor, compromised supervisor, stolen signing key, or an unenumerated external writer with independent access to the protected stores. Those conditions require separate infrastructure controls and must remain explicit residual risks.

## 3. Required process-incarnation identity

A process identity record must contain, at minimum:

- stable supervisor-managed host identity;
- OS boot-session identity recorded by the supervisor at boot (not inferred from a hostname alone);
- PID, retained only as a diagnostic locator;
- process creation time obtained from the opened process handle using GetProcessTimes;
- supervisor-generated process-instance UUID assigned before the process is admitted to writer-capable work;
- service identity and service configuration revision;
- the protected Job Object identity and supervisor launch-generation ID;
- the exact protected-store/write-scope identifiers associated with that process.

The authoritative identity is the tuple of host identity, boot-session identity, process creation time, supervisor process-instance UUID, service identity and launch generation. PID alone is never authoritative.

The supervisor must retain a process handle opened with only the rights required for querying, waiting and controlled termination. It must compare the handle-derived creation time and process-instance record with the coordinator's signed request. It must not reopen a process by PID and assume that the new handle refers to the original process incarnation.

A process handle becoming signaled proves that the referenced process has terminated; it does not prove that child processes, brokers, scheduled tasks, remote workers or other delegated writers have terminated. Those are covered separately below.

## 4. Proposed Windows containment architecture

### 4.1 Dedicated service boundary

The protected coordinator/writer host must run as a dedicated Windows service process, not as a shared svchost.exe instance or an otherwise shared service host where the supervisor cannot establish a one-to-one service/process boundary.

The service must run under a dedicated, least-privilege service identity. Protected-store ACLs must grant write access only to explicitly inventoried writer identities and required infrastructure identities. The supervisor signing identity must not be the ordinary writer identity.

SCM status is an observation, not a fencing proof. A stop request, stop-pending state, or stopped state does not by itself establish that the process tree or delegated writers can no longer write.

### 4.2 Supervisor-owned Job Object

The preferred containment boundary is a supervisor-created Windows Job Object with a restrictive security descriptor and a supervisor-owned handle. The launch contract must:

1. Create the Job Object before launching the worker.
2. Configure the Job Object before admitting any writer-capable process.
3. Prohibit breakaway behavior; do not set JOB_OBJECT_LIMIT_BREAKAWAY_OK or JOB_OBJECT_LIMIT_SILENT_BREAKAWAY_OK.
4. Use a controlled launch broker for every child process. A child created through a supported CreateProcess path must remain in the job by default.
5. Reject or explicitly account for launch paths that do not inherit the Job Object, including WMI Win32_Process.Create, external service launches, scheduled tasks, COM out-of-process servers, or other brokers.
6. Keep the Job Object handle private to the supervisor. Do not expose it to the worker or untrusted processes, and prevent untracked handle duplication.
7. Serialize process creation and shutdown through one supervisor-owned launch gate. Once fencing begins, reject new launches and drain/abort every in-flight launch request before declaring the launch boundary closed.
8. Record every admitted process instance and its handle-derived creation time in the supervisor's durable evidence.

Where explicit assignment is required, the launcher must create the process suspended, assign it to the Job Object, verify assignment and process identity, and only then resume the primary thread. If any step fails, it must terminate and wait for the still-suspended process; failure to establish containment means the launch is rejected and the supervisor must not attest that containment was complete.

This is a proposed pattern, not a claim that every Windows launch race or host configuration is already solved. In particular, the design does not assume that Job Object APIs provide an atomic barrier against every in-flight child-creation race. The supervisor must serialize its own launch requests and prove that no creation request remains in flight before the termination phase.

### 4.3 Job Object limitations

Windows Job Objects provide process grouping and management, and by default supported child processes created through CreateProcess join the job. Breakaway flags alter that behavior. Some creation mechanisms and externally delegated execution paths are outside this inheritance guarantee.

Accordingly:

- Job membership is necessary containment evidence for processes launched through the controlled broker, but it is not a complete inventory of all possible writers by itself.
- A process that can launch work through WMI, SCM, Task Scheduler, COM/RPC brokers, another service, a remote host, or an external queue creates a delegated-writer path that must be separately disabled and fenced.
- A process that can open a protected file/database handle and pass or duplicate it into another process creates a delegated handle path that must be accounted for.
- If the supervisor cannot enumerate and fence a path, the result is FENCING_INCOMPLETE; it must not sign a successful termination attestation.
- The supervisor must not infer complete containment from a single Job Object process-count query or from a PID list.

The implementation must validate the actual Windows version, nested-job behavior, parent-job constraints, service hosting model, and deployment policies. If the environment prevents the required Job Object contract, this design has no automatic fallback to PID polling; the platform integration remains blocked pending a separately reviewed containment mechanism.

## 5. Fencing protocol

The supervisor protocol has explicit phases. A phase failure is terminal for that attempt and must produce no successful attestation.

### Phase A — Register and bind

1. Receive a read-only fencing request containing the exact coordinator database UUID, freeze ID, freeze epoch, mode, old owner host/PID/process-instance identity, participant-manifest digest, active-lease inventory digest/count, and the requesting new coordinator identity/challenge.
2. Resolve the old owner only through the supervisor's durable process-instance registry; do not discover it by PID alone.
3. Verify host identity, boot-session identity, service identity, launch generation, process creation time, and the Job Object assignment recorded when the process was admitted.
4. Compare the request against the supervisor's immutable launch record and the protected-store writer inventory.
5. If any identity is missing, ambiguous, mismatched, or no longer backed by an authoritative supervisor record, return FENCING_INCOMPLETE.

### Phase B — Close all writer admission

1. Atomically close the supervisor launch gate for the exact old process-instance and its writer scope.
2. Reject all new child launches, worker dispatches, scheduled work, broker requests and delegated operations within that scope.
3. Wait for every already-started launch/dispatch request to reach a known terminal outcome.
4. Record the closed-gate generation and the complete set of admitted process instances.
5. If any launch path cannot be closed or any in-flight request cannot be resolved, fail closed.

Closing admission must happen before terminating processes. Otherwise a child or delegated worker could be created after the supervisor's process inventory was captured.

### Phase C — Terminate and observe

1. Invoke controlled termination of the exact Job Object (or the explicitly enumerated process handles if a separately approved containment implementation is used).
2. Wait on retained process handles and the Job Object completion state until every contained process has terminated.
3. Re-query the Job Object and reconcile its active-process state with the supervisor's admitted-process ledger.
4. Verify that no process from the old launch generation remains active and no new process was admitted after the launch gate closed.
5. Verify that every separately inventoried delegated writer has been stopped or irrevocably fenced using its own platform-backed mechanism.
6. Verify that no protected-store writer identity remains active outside the declared supervisor scope.

The supervisor must distinguish “termination requested” from “termination observed.” A successful API return from a termination request is not, on its own, proof that all processes have exited. Timeouts, access-denied results, unsupported queries, incomplete process inventories, or inconsistent counts produce FENCING_INCOMPLETE.

### Phase D — Establish store-writer boundary

The supervisor must verify that all processes and service identities capable of writing the protected stores are within the fenced scope. The inventory must include:

- the coordinator and all Worker/XOSOMB/recovery/checkpoint/archive/anchor writer processes;
- child processes and process brokers;
- service, scheduled-task, WMI, COM/RPC and remote-worker paths;
- duplicated/inherited handles or other delegated access to protected database/object-store paths;
- any other principal granted write access by NTFS ACLs or application-level credentials.

Changing an NTFS ACL is not sufficient proof that already-open write handles have become unusable. Revoking a credential or changing a group membership is not sufficient proof that already-issued tokens, open handles, brokered work or remote sessions have ceased to write. Such controls may be supporting containment measures but cannot replace observed termination/fencing of every writer path.

If the protected-store access inventory is incomplete, if another process can retain a write-capable handle, or if a writer exists outside the supervisor's authority, no successful attestation may be issued.

### Phase E — Produce signed evidence

Only after Phases A–D succeed may the independent supervisor authority sign a canonical attestation. The signed evidence must include:

- protocol ID and version;
- authority ID, attestation ID and signing-key ID/fingerprint;
- stable host identity and boot-session identity;
- exact coordinator database UUID, freeze ID, epoch, mode, freeze timestamp and participant-manifest digest;
- exact old owner process-instance identity, including PID and handle-derived creation time;
- exact new coordinator process-instance identity and one-time challenge;
- Job Object identity, launch generation, closed launch-gate generation and containment policy fingerprint;
- the complete admitted-process inventory digest and terminated-process inventory digest;
- delegated-writer scope inventory digest and per-scope fencing result;
- protected-store identity/write-scope digest;
- termination-requested and termination-observed timestamps;
- evidence bundle reference and SHA-256 digest;
- explicit result FENCED_COMPLETE or a refusal result (only FENCED_COMPLETE is signable for takeover).

The attestation must bind the exact request and the complete evidence digests. A signature authenticates the supervisor's assertion; it does not independently prove that a weak or compromised supervisor performed the fencing correctly. Evidence retention, supervisor integrity and authority-key custody remain separate controls.

## 6. Required supervisor state machine

| State | Meaning | Permitted next state |
|---|---|---|
| REGISTERED | Exact process incarnation and launch scope recorded | ADMISSION_CLOSED |
| ADMISSION_CLOSED | All launch/dispatch paths closed; no in-flight launch unresolved | TERMINATING |
| TERMINATING | Termination requested; process exit not yet fully observed | FENCED_COMPLETE or FENCING_INCOMPLETE |
| FENCED_COMPLETE | Every contained process and delegated writer verified terminated/fenced | Terminal; may produce signed evidence |
| FENCING_INCOMPLETE | Any ambiguity, timeout, unsupported path, identity mismatch or residual writer | Terminal refusal; no success attestation |

There is no transition from FENCING_INCOMPLETE to FENCED_COMPLETE by waiting longer, changing a PID, or accepting an operator assertion. A new attempt requires a fresh exact request and a new evidence record after the underlying condition is resolved.

## 7. Failure and crash behavior

- Supervisor crashes before admission closes: no attestation; the coordinator state remains unchanged.
- Supervisor crashes after admission closes but before termination is observed: no attestation; the scope remains blocked pending a separately authorized supervisor recovery procedure.
- Supervisor crashes after termination but before signing: no attestation is inferred. A recovery supervisor must independently reconstruct the exact launch and fencing evidence before a new signed result.
- Old process cannot be opened or identity does not match: fail closed; PID lookup is not a fallback.
- Job Object cannot be queried or contains unexpected processes: fail closed.
- Child launch is in flight during fencing: fail closed until the launch broker proves a terminal outcome and the resulting process is included in the termination inventory.
- External/delegated writer is discovered: close its admission and fence it through its own documented mechanism; otherwise refuse.
- A process remains alive after termination request: refuse; do not report completion based on elapsed time.
- Store ACL or writer inventory cannot be verified: refuse.
- Duplicate Job Object handles or unknown handle holders are possible: refuse to rely on last-handle-close semantics as a termination guarantee.
- Evidence bundle cannot be durably retained or hashed: no signed success attestation.

The supervisor must never delete coordinator leases, rewrite coordinator state, change the freeze epoch, or decide that recovery is complete. Its sole output is evidence for the coordinator's separately designed and authorized takeover verifier.

## 8. Coordinator integration boundary

The future .34 takeover verifier may accept only a valid .36 supervisor attestation that matches every field in the durable v3 coordinator state and the requesting process's one-time challenge.

The coordinator must still perform its own atomic BEGIN IMMEDIATE re-read and compare-and-swap. It must preserve the freeze ID, freeze epoch, participant-manifest digest, every operation lease and every .33 reconciliation receipt. A successful transfer must result only in RECOVERY_REQUIRED with the dedicated takeover reason.

The supervisor does not authorize a RECOVERY_REQUIRED → OPEN transition, diagnostic success, writer admission, source repair, live capture, scheduler operation or production deployment.

## 9. Required Windows integration tests before implementation acceptance

All tests must run on the actual supported Windows editions/builds and service-account model. Mocked process lists or synthetic Ed25519 signatures are not sufficient evidence for the platform contract.

1. Verify process creation-time identity using a retained process handle and prove PID reuse cannot substitute another process instance.
2. Launch a dedicated worker suspended, assign it to the configured Job Object, verify membership, then resume it; verify assignment failure leaves no runnable uncontained worker.
3. Verify default child-process inheritance for every supported launch API.
4. Attempt breakaway creation and verify it is rejected by the configured job policy.
5. Attempt child creation through WMI Win32_Process.Create, Task Scheduler, SCM, COM/RPC and any deployed broker; verify these paths are blocked or independently inventoried/fenced.
6. Race child creation against launch-gate closure and termination; prove no unaccounted child survives and no in-flight request is omitted.
7. Verify duplicate/inherited Job Object handle policy and ensure no untracked holder can keep or manipulate the job.
8. Terminate the Job Object and wait for all process handles/job completion; prove the supervisor does not sign before observed termination.
9. Verify unexpected process membership, access denied, unsupported API, timeout and incomplete inventory all produce FENCING_INCOMPLETE.
10. Verify every protected-store write principal and delegated writer path is enumerated; test retained handles and already-running external workers.
11. Crash/restart the supervisor at every protocol phase; prove no phase can be mistaken for successful fencing without durable evidence.
12. Verify signed attestation canonicalization, request binding, evidence digest, challenge replay rejection and key rotation/revocation policy.
13. Verify the coordinator rejects wrong database UUID, freeze ID/epoch/mode, old/new owner, manifest, lease inventory, supervisor scope, process creation time, challenge or evidence digest.
14. Race two takeover requests and prove only one exact compare-and-swap receipt can be committed.
15. Prove all failures preserve coordinator state, leases and receipts exactly.
16. Run focused Windows integration tests, the complete capture feature suite, TypeScript checks, repository lint/format checks and the full CI/reality-proof gates on the same commit.

A Windows CI runner may provide useful automated coverage, but production-like service identity, ACL, Job Object and delegated-writer tests must also run in the intended deployment environment. A green synthetic suite alone cannot close this gate.

## 10. Acceptance criteria and explicit non-goals

This design is ready for implementation planning only when reviewers can approve:

- the exact supported Windows versions/builds and service-hosting model;
- the dedicated service identity and protected-store ACL/write-principal inventory;
- the supervisor-owned process-launch broker and no-breakaway Job Object policy;
- a complete inventory of child and delegated writer creation paths;
- the admission-close/termination/observed-exit state machine;
- the evidence bundle schema, retention boundary and independent signing-key custody;
- the real Windows integration-test matrix and its deployment-specific execution owner.

Out of scope: implementing the supervisor, installing services, changing SCM configuration, modifying ACLs, creating or terminating processes, issuing attestations, enabling .34 takeover, changing coordinator state, deleting/reassigning leases, recovery-to-OPEN, writer-adapter integration, live capture, scheduler activation or production deployment.

**Current disposition:** .36 defines the proposed Windows supervisor fencing contract. It is design only and requires review of deployment-specific process launch paths, writer identities and OS-level integration evidence before implementation. No supervisor authority is provisioned and no takeover is enabled. Production remains **BLOCKED**.

## 11. Platform references

The following Microsoft documentation defines the relevant Win32 primitives. These APIs provide building blocks, not an end-to-end proof that every MysticOS writer is contained:

- [Job Objects](https://learn.microsoft.com/en-us/windows/win32/procthread/job-objects) — process grouping, child inheritance, breakaway behavior, nested jobs and termination.
- [AssignProcessToJobObject](https://learn.microsoft.com/en-us/windows/win32/api/jobapi2/nf-jobapi2-assignprocesstojobobject) — assignment requirements and failure behavior.
- [GetProcessTimes](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-getprocesstimes) — process creation/exit timing from a process handle.
- [JOBOBJECT_BASIC_LIMIT_INFORMATION](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_basic_limit_information) — breakaway and kill-on-job-close flags.
- [CreateJobObjectW](https://learn.microsoft.com/en-us/windows/win32/api/jobapi2/nf-jobapi2-createjobobjectw) — Job Object creation and handle lifetime.
