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

## Acceptance evidence still required

- Unit tests for internal API request serialization, rejection after admission closes, one-in-flight semantics and STOP races.
- Tests proving graceful EOF is delivered only after the active relay completes, plus bounded timeout/fence behavior.
- Live M1 service-token verification of the same-process control handshake and live WorkerCommand/Publication authentication.
- End-to-end Ready validation against the verified manifest, health request, capture request, publication and service STOP/drain.
- Targeted Prettier/ESLint/TypeScript/Vitest or .NET Release build/smokes as applicable, followed by commit and push to `main`.

This record locks the trust boundary and request ownership decision. It does not claim that the lifecycle integration or its acceptance evidence is implemented.
