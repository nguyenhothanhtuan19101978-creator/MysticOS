# P1-A2 — Supervisor Control Client Decision

**Date:** 2026-12-27  
**Decision:** APPROVED BY OWNER  
**Scope:** Native Windows Supervisor control-plane boundary  
**Production status:** BLOCKED — this decision does not authorize service installation, startup, ACL changes, or Trust provisioning.

## Decision

`WindowsSupervisorControlPipeConnection.Client` is an internal API endpoint used only by code executing inside the `MysticOSSupervisor` service process. It is the client side of the same-process named-pipe loopback; it is not an endpoint for another local process, a remote process, the Worker, or an external caller.

The API is limited to the existing control protocol operations:

- `health`
- `lottery.capture`
- `xosomb.capture`

No HTTP listener, TCP listener, second named-pipe listener, IPC proxy, or external client allowlist is to be introduced for this API.

## Security boundary

- The control server DACL remains protected and admits only the exact `NT SERVICE\\MysticOSSupervisor` SID.
- The loopback connection must continue to authenticate both the connecting PID as the current Supervisor process and the impersonated client token SID as the exact Supervisor service SID.
- The Worker SID is not admitted to the control endpoint. Worker communication remains on the separate authenticated WorkerCommand pipe.
- Object publication remains on the separate Worker-only Publication pipe. It must not be routed through the control API.
- The control client handle is owned, retained and disposed by the Supervisor service lifecycle. It is not duplicated, inherited, serialized, or exposed to another process.

## Required lifecycle integration

The service lifecycle must create the control loopback and connect its internal client before marking the service RUNNING. The internal API must validate the existing strict request envelope and serialize requests through the relay to the one admitted Node process.

STOP/SHUTDOWN must:
1. Close control-request admission so no new health/capture request begins.
2. Await the one in-flight serialized relay operation, bounded by the configured drain deadline.
3. Close the WorkerCommand stream to deliver EOF to Node only after the active request has completed.
4. Await Node exit using the retained admitted-process handle.
5. Fence the Job Object if EOF drain or process exit exceeds its bounded timeout; report the drain as incomplete.
6. Stop and await the Publication accept loop, then dispose Publication, WorkerCommand, Control client/server, Job Session and remaining session resources.
7. Never report successful application drain after a forced Job Object fence.

The implementation must be race-safe when STOP arrives during startup, readiness validation, an active request, or publication handling.

## Explicit non-goals and prerequisites

This decision does not grant permission to:
- install or start `MysticOSSupervisor`;
- change any filesystem DACL, account, group membership, user right, service identity or LSA secret;
- create or modify deployment Trust material;
- create the `objects/sha256` tree or its 256 shards;
- enable live Lottery/XOSOMB capture.

Service startup remains fail-closed on signed deployment Trust, artifact verification, Worker token acquisition, pre-provisioned publication tree and exact effective-access requirements. The source decision alone does not make M1 production-ready.

## Source integration status — 2026-12-27

The lifecycle integration is now present on `main`:

- `WindowsSupervisorControlClient` exposes only in-process `health`, `lottery.capture`, and `xosomb.capture` calls. It serializes dispatch, stops admission atomically, and does not cancel an admitted request midway through its request/response exchange.
- `RunRelayAsync` signals readiness only after validating the Node Ready frame against the signed deployment manifest.
- `ServiceMain` now creates the Worker-only Publication and WorkerCommand endpoints before launch, launches the verified Node executable and bundle with the restricted Worker token and allowlisted environment, authenticates WorkerCommand, creates the same-process Control loopback, and marks RUNNING only after Ready validation.
- Runtime monitoring observes the retained Node process handle. STOP closes control admission, drains the active exchange, closes WorkerCommand to deliver EOF, waits for Node exit, and stops Publication after Node exit. Timeout paths fence the Job Object and report an incomplete drain.
- A STOP signal already pending during synchronous startup preflight is now checked immediately before Node launch; startup is cancelled cleanly rather than starting a new Worker. STOP arriving during launch/connect/readiness continues through the registered startup cancellation and Job Object cleanup path.
- `--windows-supervisor-startup-stop-smoke`: PASS on M1. It verifies that the pre-launch stop guard rejects an already-signaled STOP event and permits startup when no STOP is pending.
- `--windows-supervisor-control-client-smoke` exercises active-request drain and rejection after admission closes.

**Verification evidence from M1:**

- Fast-forward synchronization to `381888bc`: PASS.
- .NET 8 Release build: PASS.
- `--windows-supervisor-control-pipe-smoke`: PASS.
- `--windows-supervisor-control-protocol-smoke`: PASS.
- `--windows-supervisor-control-client-smoke`: PASS, including active-request drain and admission-close rejection.
- `--windows-object-publication-smoke`: PASS.
- `--windows-worker-environment-smoke`: PASS.
- `--windows-job-smoke`: PASS.
- All seven targeted native smokes are now confirmed PASS across the M1 runs: Control Pipe, Control Protocol, Control Client (active-request drain and closed-admission rejection), Object Publication, Worker Environment, Job Object and Startup STOP guard.
- No service was installed or started. These results establish compilation and targeted native smoke behavior, not live service acceptance.
- No service was installed or started. These results establish compilation and targeted control-channel behavior, not live service acceptance.

## Acceptance evidence still required

- Additional tests for one-in-flight semantics, STOP races during startup/readiness/publication, graceful EOF ordering, and bounded timeout/Job Object fencing.
- Run the not-yet-executed `--windows-object-publication-smoke`, `--windows-worker-environment-smoke`, and `--windows-job-smoke` regression smokes.
- Live M1 service-token verification of the same-process control handshake and live WorkerCommand/Publication authentication.
- End-to-end Ready validation against the verified manifest, health request, capture request, publication and service STOP/drain.
- Production prerequisites: signed Trust files, LSA credential, pre-provisioned object shard tree, and verified effective access for the actual service and Worker tokens.

The source integration and the targeted build/control-channel gates are complete. The service is not production-accepted and has not been installed or started.
