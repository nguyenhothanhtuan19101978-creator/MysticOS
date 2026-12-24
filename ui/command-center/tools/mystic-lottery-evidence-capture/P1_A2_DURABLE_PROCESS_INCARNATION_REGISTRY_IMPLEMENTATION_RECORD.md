# P1-A2 Durable Process-Incarnation Registry — implementation record

**Date:** 2026-12-24  
**Repository:** `nguyenhothanhtuan19101978-creator/MysticOS`, branch `main`  
**Scope:** Source-only implementation slice; no Windows service installation or host configuration changes.

## Implemented

- Added a file-backed append-only JSONL journal with monotonically increasing sequence numbers and a SHA-256 hash chain.
- Binds the journal to a host ID derived from the read-only Windows `MachineGuid`; the raw MachineGuid is not persisted.
- Records boot-session identity derived from Windows uptime and a rounded UTC boot-time estimate. A changed boot identity is appended as a new boot-session event.
- Generates a new supervisor-instance ID on each journal open.
- Reserves and durably appends a monotonically increasing launch generation before process creation.
- Persists Job session start and process admission records. Process admission is flushed before the primary thread is resumed.
- Persists launch-abort records when a recorded process cannot be resumed.
- Persists a fence observation only after Job Object completion and every retained process handle is signaled.
- Reopens and verifies the journal hash chain and host/boot identity in the Windows smoke mode.

## Fail-closed behavior and limits

- Missing journal directory, non-absolute path, unavailable MachineGuid, host mismatch, malformed/truncated records, unknown event types, invalid hash chain, launch-generation discontinuity, sharing violation or write/flush failure aborts initialization or the operation.
- The journal requires an explicitly supplied absolute path; this slice does not choose or create a production data location and does not modify ACLs.
- `Flush(true)` requests an OS flush but does not establish NTFS directory-entry synchronization or host-power-loss durability. No such claim is made.
- The boot-session identity uses a rounded UTC boot-time estimate derived from `GetTickCount64`; a material wall-clock adjustment can conservatively cause an identity mismatch and fail closed.
- This is not a Windows service host, IPC launch broker, crash-recovery protocol, signed fencing attestation, delegated-writer reconciliation or production integration.

## Verification

The M1 Windows build and `--windows-job-smoke` must pass before this source slice is considered host-verified. The smoke mode uses a temporary journal outside the protected Data Root and deletes it after the check when possible.

**P1-A2 remains OPEN / NOT PASS. Production readiness remains BLOCKED.**


## Follow-on Job Object acceptance probes — source added, M1 verification pending

The explicit Windows smoke mode now also:
- queries the live Job Object limit flags and requires kill-on-job-close while both breakaway flags remain disabled;
- launches a contained probe process that checks its own Job membership;
- asks that contained process to start a child and checks the child is also in a Job;
- attempts `CREATE_BREAKAWAY_FROM_JOB` from the contained process and requires Windows to deny it;
- waits for the admitted worker through its retained process handle before completing the fence observation.

These are source-level additions only. They are not host-verified until the updated M1 Release build and smoke mode pass.


## M1 verification result — durable registry and Job Object containment (2026-12-24)

Operator supplied the M1 Windows 10 Pro x64 Release build and smoke output:
- Build succeeded with 0 warnings and 0 errors.
- `WINDOWS_JOB_OBJECT_ASSIGNMENT=PASS`
- `WINDOWS_SUSPENDED_LAUNCH=PASS`
- `WINDOWS_JOB_NO_BREAKAWAY_POLICY=PASS`
- `WINDOWS_JOB_CHILD_INHERITANCE=PASS`
- `WINDOWS_LAUNCH_GATE_CLOSE=PASS`
- `WINDOWS_JOB_TERMINATION_OBSERVED=PASS`
- `WINDOWS_PROCESS_HANDLE_IDENTITY=PASS`
- `WINDOWS_INCARNATION_REGISTRY_DURABILITY=PASS`

**Disposition:** the durable-registry and tested Job Object primitive/containment probe slice is verified on M1. This does not complete P1-A2: production Windows service host, launch-broker IPC, durable crash recovery/reconstruction, signed fencing evidence and delegated-writer reconciliation remain open. P1 remains OPEN / NOT PASS; production remains BLOCKED.
