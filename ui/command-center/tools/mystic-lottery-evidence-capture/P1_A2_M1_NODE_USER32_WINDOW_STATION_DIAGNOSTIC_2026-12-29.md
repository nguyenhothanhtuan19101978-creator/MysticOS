# P1-A2 M1 — Node USER32 / Window Station diagnostic checkpoint

**Date:** 2026-12-29  
**Status:** ROOT-CAUSE INVESTIGATION IN PROGRESS — P1-A2 OPEN / NOT PASS / PRODUCTION BLOCKED  
**Scope:** Read-only analysis of the Node process startup failure under the Worker Batch token.

## Observed runtime evidence

- Node.js: `C:\\Program Files\\nodejs\\node.exe`, v24.18.0.
- Under the raw Worker Batch token, CMD exits successfully but Node exits with `0xC0000142`. The result persists when the working directory is `C:\\Windows\\System32` and when CMD creates Node as a child.
- The restricted Worker token previously caused both CMD and Node to fail with `0xC0000022`. Removing restricting SIDs in the diagnostic token restored CMD startup but did not restore Node startup. This separates the observed CMD restriction failure from the remaining Node initialization failure.
- CDB Loader Snaps recorded the initialization routine for `C:\\Windows\\System32\\USER32.dll` failing during `DLL_PROCESS_ATTACH`, followed by process initialization failure `0xC0000142`. This identifies the failing module initialization stage; it does not identify the specific USER32 operation or prove the underlying cause.
- A diagnostic attempt to reopen the Node process token returned `ERROR_ACCESS_DENIED (5)`. This is a process/token-handle access result, not evidence that the launched process had the wrong token.

## Window Station and Desktop evidence

- Worker process Window Station: `Service-0x0-155e950$`.
- Worker thread Desktop: `Default`.
- The observed Window Station DACL contains four Allow ACEs: two for `NT SERVICE\\MysticOSSupervisor` (one object ACE and one inheritable ACE) and two for `BUILTIN\\Administrators` (one object ACE and one inheritable ACE).
- The observed Desktop DACL contains two Allow ACEs: one for `NT SERVICE\\MysticOSSupervisor` and one for `BUILTIN\\Administrators`.
- The Worker SID `S-1-5-21-3186558592-541748550-4220945294-1008` has no explicit ACE in either DACL. The Worker SID is also not present as an ACE trustee through the SID count audit.
- AccessCheck using the Worker Batch token denied the tested Window Station rights (including `WINSTA_ENUMDESKTOPS`, `WINSTA_READATTRIBUTES`, `WINSTA_CREATEDESKTOP`, `WINSTA_ENUMERATE`) and the tested Desktop rights (including `DESKTOP_READOBJECTS`, `DESKTOP_CREATEWINDOW`, `DESKTOP_ENUMERATE`, `DESKTOP_WRITEOBJECTS` and `DESKTOP_SWITCHDESKTOP`); each reported `GRANTED=0`.
- The Window Station owner/group and the ACE trustee are the Supervisor service SID. The DACL audit resolved the other trustee as `BUILTIN\\Administrators`.

## Source-level launch configuration

GitHub `main` `WindowsJobSession.cs` (blob `3cb578e84378b9a99976fc9f9c264f68abc06ea9`) constructs:

```csharp
var startup = new StartupInfo { Size = Marshal.SizeOf<StartupInfo>() };
```

The same startup structure is passed to both `CreateProcessW` and `CreateProcessWithTokenW`. `StartupInfo.Desktop` is null by default; the source does not assign `lpDesktop`. The source also leaves `STARTF_USESTDHANDLES` unset and standard-handle fields zero.

Windows documents that a child process normally inherits its parent's Window Station when `SetProcessWindowStation` has not been called. The source-level null Desktop setting is therefore consistent with inherited Window Station/Desktop association, but the current evidence does not yet prove the exact handle/access path used by Node during USER32 initialization.

## Microsoft API contract cross-check — 2026-12-31

Microsoft's current `CreateProcessWithTokenW` documentation states:

- If `STARTUPINFO.lpDesktop` is NULL or empty, the new process inherits the desktop and window station of its parent process.
- In that NULL/empty case, the function adds permission for the specified user account to the inherited window station and desktop.
- The function returns before the new process has finished initialization; a required DLL initialization failure can terminate the process, and the caller must inspect its termination status.

Source: https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createprocesswithtokenw (reviewed 2026-12-31; page metadata reports last update 2023-02-02).

This is directly relevant to the existing launch source: `WindowsJobSession.cs` passes `StartupInfo.Desktop = null` to `CreateProcessWithTokenW`. The earlier DACL observation (no Worker user-SID ACE among the four Window Station ACEs or two Desktop ACEs) is therefore an unresolved discrepancy against the documented API contract. It is not safe to infer from the earlier AccessCheck alone that the API did not add permission: the existing evidence does not provide a before/after security-descriptor snapshot tied to the exact CreateProcessWithTokenW call, nor a same-call correlation of the token's user SID and logon SID.

Microsoft documents a read-only observation path:
- `GetProcessWindowStation` returns the calling process's Window Station handle and permits `GetUserObjectInformation` / `GetUserObjectSecurity` queries: https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-getprocesswindowstation
- `GetThreadDesktop(threadId)` returns the desktop handle assigned to the specified thread; that handle can be passed to `GetUserObjectInformation` / `GetUserObjectSecurity`: https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-getthreaddesktop
- `GetUserObjectInformation` supports `UOI_NAME`, `UOI_TYPE`, and `UOI_USER_SID`: https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-getuserobjectinformationw
- The Window Station/Desktop function index lists `GetUserObjectSecurity` as the read API for their security information: https://learn.microsoft.com/en-us/windows/win32/winstation/window-station-and-desktop-functions

### Mandatory side-effect correction — do not run the NULL-desktop probe

The previously proposed before/after probe used `StartupInfo.Desktop = null` and described itself as non-mutating. That description was incorrect.

Microsoft explicitly documents that `CreateProcessWithTokenW` automatically adds permission for the specified user account to the inherited Window Station and Desktop when `lpDesktop` is NULL or empty. Therefore, calling this API with the current launch configuration can change both object DACLs as a side effect, even when the diagnostic code never calls `SetUserObjectSecurity`. The documentation does not promise that those added ACEs are removed when the child exits.

**Do not run a NULL/empty-`lpDesktop` probe against the live Supervisor Window Station/Desktop under the current no-ACL-mutation boundary.** Recording the before/after DACL would detect a mutation; it would not prevent one.

Source: https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createprocesswithtokenw

### Revised non-mutating stage 1 — explicit desktop, suspended process

The first diagnostic stage must use the explicit, non-empty `lpDesktop` form:

1. Read the calling process Window Station with `GetProcessWindowStation` and the calling thread Desktop with `GetThreadDesktop(GetCurrentThreadId())`.
2. Read `UOI_NAME`, `UOI_TYPE`, `UOI_USER_SID`, and the security descriptors for both objects. Record the exact Worker token User SID and Logon SID from the already-held primary token.
3. Form the documented `lpDesktop` name as `<WindowStationName>\\<DesktopName>` and pass that non-empty value to `CreateProcessWithTokenW` with `CREATE_SUSPENDED`. Microsoft states that when an explicit desktop is supplied, adding permission for the specified account is the application's responsibility; the API does not perform the automatic inherited-object grant described for NULL/empty `lpDesktop`.
4. If creation succeeds, immediately assign the process to the existing Job Object, query `GetThreadDesktop(returnedThreadId)`, record object identity and security information, and terminate the still-suspended process. Confirm process termination and Job Object fencing. Never call `ResumeThread`.
5. Compare before/after descriptors and fail the diagnostic if either DACL changes. If explicit desktop creation fails, preserve the exact Win32 error and do not fall back to NULL/empty `lpDesktop`.

This stage is designed to establish the exact object names, target Desktop association, token principals, and whether the API accepts creation against the explicitly named objects—without invoking the NULL-desktop automatic DACL grant. Because the thread remains suspended, it does **not** test USER32 DLL initialization and must not be reported as reproducing or resolving `0xC0000142`.

### Separate stage 2 — USER32 initialization (requires separate approval)

A failure-specific USER32 test must use an explicitly named Desktop and a purpose-built, minimal diagnostic executable that loads `user32.dll` and reports the exact load/initialization status. That executable must run under the same Worker primary token and within a kill-on-close Job Object. It must not be Node, the production Worker bundle, or capture code. The test must not use NULL/empty `lpDesktop`, and before/after DACL snapshots must prove that neither object descriptor changed.

Do not build/run this stage or resume any child until its exact executable, output channel, timeout, and termination procedure have been reviewed. It is a process launch under the Worker identity and requires separate authorization. It must not be conflated with stage 1.

Neither stage may call `SetProcessWindowStation`, `SetThreadDesktop`, `SetUserObjectSecurity`, `SetUserObjectInformation`, or otherwise mutate an ACL. No fallback to an empty or NULL `lpDesktop` is permitted.

## Assessment and limits

The evidence establishes all of the following:
1. Node fails during process initialization with `STATUS_DLL_INIT_FAILED (0xC0000142)`.
2. Loader Snaps localizes the failing DLL initialization to USER32's process-attach routine.
3. The Worker Batch token fails the recorded AccessCheck requests against the Supervisor's current Window Station and Desktop DACLs.
4. Those DACLs contain no Worker SID ACE and grant the listed rights to the Supervisor service SID and Administrators.

**Not yet proven:** that a particular denied Window Station/Desktop right is the direct cause of USER32's initialization failure; which USER32 call fails; whether the Node process inherited the same object handles/association as the diagnostic thread; or whether another USER32 initialization dependency is involved.

## Safety boundary and next investigation

- No Window Station/Desktop ACL, account, group, privilege, token policy, service configuration or credential was changed.
- No Worker production bundle or capture was launched.
- P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.
- Do not grant Worker access or modify either DACL based only on the current AccessCheck output.
- Next investigation: inspect the actual Window Station/Desktop association and access-bearing handles in the Node process, and obtain a failure-specific USER32/Win32 diagnostic before proposing a least-privilege security-descriptor change.

## M1 follow-up — no-restricting-SIDs Node result and installed service inventory — 2026-12-31

**Evidence source:** operator-supplied M1 terminal output in the 2026-12-31 session. The individual probe timestamp was not included in the copied output.

### Runtime inventory

- `MysticOSSupervisor` is installed and currently `Stopped`; StartMode is `Manual`.
- Configured service identity: `NT SERVICE\MysticOSSupervisor`.
- Service image: `F:\MysticOS-D-Backup\MysticOS-Máy 1\ui\command-center\tools\mystic-lottery-evidence-capture\windows-supervisor\bin\Release\net8.0-windows\MysticOS.WindowsSupervisor.exe` with `--service` argument.
- Reported image length: 152,064 bytes. The displayed LastWriteTime was truncated, and the copied output did not include a SHA-256 value. The installed image therefore cannot yet be bound to a specific GitHub source commit from this evidence.
- Matching Supervisor and LotteryEvidenceCapture Node processes: none.
- No service lifecycle operation is inferred from this read-only inventory; the recorded state is the operator-supplied end state.

### Node diagnostic output

Exact operator-supplied markers:

```text
WORKER_NO_RESTRICTING_SIDS_NODE_RESULT=0xC0000142
WORKER_NO_RESTRICTING_SIDS_CONTROL_EXIT_CODE=0x00000000
NODE_RESTRICTED_TOKEN_STARTUP=FAIL:InvalidOperationException:WORKER_NO_RESTRICTING_SIDS_NODE_STARTUP_EXIT:0xC0000142
```

The operator-labelled no-restricting-SIDs variant still reports Node process initialization failure with `STATUS_DLL_INIT_FAILED (0xC0000142)` while the control process exits successfully. This is consistent with the 2026-12-29 observation that removing restricting SIDs restored CMD startup but did not restore Node startup. It weakens the hypothesis that the restricting-SID list alone explains the Node failure.

This output does **not** identify the failing USER32 operation or establish whether the remaining cause is an authorization-group/context-group attribute, privilege, integrity, Window Station/Desktop access, inherited object association, or another DLL initialization dependency. The exact token dump, test harness/source revision and installed executable SHA-256 were not included; treat the markers as operator runtime evidence, not a reproducible source-level test result.

### Source review and safety gate

Reviewed GitHub `main` at `3b5883bb8ae71d3ec93599f91be5d891a0cb585c`:
- `WindowsWorkerTokenProvider.cs` blob `f78de6d3eeb582323e83405599dd249622e4b6cb` keeps the five authorization groups in `AllowedGroups`. `S-1-2-1` (Console Logon) and `S-1-5-15` (This Organization) are separately listed in `ExpectedContextGroups`; they are not authorization allowlist entries and are not the restricted-SID set. Their provenance/classification remains distinct from authorization.
- `WindowsWorkerUser32InitRuntimeDiagnostic.cs` blob `38087f6c1f6388fa1fc6ec70cd3ce4023c7d50ed` uses an explicit non-empty desktop name for its diagnostic `CreateProcessWithTokenW` launch; do not substitute a NULL/empty desktop because the documented API may add permissions to inherited Window Station/Desktop objects.
- `WindowsJobSession.cs` blob `118faca0c568618880e76b47c6201371af9ef9c1` has an unresolved launch-failure cleanup gap: when exact-process termination fails or its wait is not observed inside `LaunchSuspendedThenResumeCore`, it disposes the process handle and throws before returning an `AdmittedProcess`. The runtime diagnostic caller consequently still has `process == null`; its `finally` only retains the session when `process != null`, otherwise `Dispose()` closes the Job handle whose policy is kill-on-close. This path does not preserve the exact handles and an unresolved cleanup fence as required. No further resumed Worker diagnostic should use this path until it is corrected and validated.

No ACL, account, group membership, privilege, credential, service configuration, or Data Root change is recorded. No production capture or live Worker protocol was run. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.

**Next action:** harden `WindowsJobSession` so failed/unobserved exact-process cleanup retains the process handle, Job handle and registry/session state even when launch throws before returning `AdmittedProcess`; add deterministic coverage for that failure path, then perform a targeted .NET Release build/smoke without starting the service or launching another Worker.


## M1 follow-up — targeted Release build and unresolved-cleanup retention smoke — 2026-12-31 21:02 +07:00

**GitHub source baseline:** `main` at `0e57755714cd95d1505a2d00f4926af69f2eac59`.  
**Evidence source:** operator-supplied M1 terminal output.  
**Result:** targeted build and deterministic cleanup-retention smoke PASS. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

### Build and smoke output

```text
LEGACY_SOURCE_PRESERVED=75A1AF302C926D5CE91D76C3D6A5A6C26A485DE34FBB9E448E30ABE871975894
Build succeeded.
0 Warning(s)
0 Error(s)
Time Elapsed 00:00:04.09
SUPERVISOR_RELEASE_BUILD=PASS
WINDOWS_JOB_UNRESOLVED_LAUNCH_CLEANUP_RETENTION=PASS
WINDOWS_JOB_UNRESOLVED_LAUNCH_PROCESS_HANDLE_RETAINED=PASS
WINDOWS_JOB_UNRESOLVED_LAUNCH_THREAD_HANDLE_RETAINED=PASS
WINDOWS_JOB_UNRESOLVED_LAUNCH_JOB_HANDLE_RETAINED=PASS
WINDOWS_JOB_UNRESOLVED_LAUNCH_REGISTRY_RETAINED=PASS
SERVICE_REMAINS_STOPPED=PASS
INSTALLED_SERVICE_BINARY_UNCHANGED=PASS
P1A2_TARGETED_VERIFICATION=COMPLETE
```

### Interpretation

The current `main` source compiles as Release with zero warnings/errors when the stale local source file is excluded from the project directory. The smoke deterministically forces the unadmitted-launch cleanup-unresolved path and proves retention of:
- the exact process handle;
- the exact thread handle;
- the Job Object handle;
- the registry/session state, including registry writability after Dispose was invoked.

The smoke is a local deterministic handle-lifetime test; it does not launch the production Worker or prove USER32 initialization.

### Legacy file and service integrity

The local untracked file `WindowsWorkerUser32InitDiagnostic.cs` was preserved outside the project directory at:
`tools/mystic-lottery-evidence-capture/windows-supervisor-local-preserved-20261231/WindowsWorkerUser32InitDiagnostic.cs`.

SHA-256 after preservation:
`75A1AF302C926D5CE91D76C3D6A5A6C26A485DE34FBB9E448E30ABE871975894`.

The installed `MysticOSSupervisor` service remained Stopped. The before/after SHA-256 comparison of the installed service image was equal; the digest itself was not included in the copied output. No service binary was replaced and no service lifecycle operation was performed.

### Scope limits and next step

This result closes the specific source/build blocker and validates the unresolved-cleanup retention regression smoke. It does not close the USER32/Window Station root-cause investigation or any production acceptance criterion.

Next: continue read-only review of the current explicit-desktop USER32 diagnostic and available evidence. Do not run the preserved legacy diagnostic, start Node/Worker, use NULL/empty `lpDesktop`, alter DACLs, provision identities/credentials, or activate capture. A resumed child / USER32 initialization test remains separately gated and requires explicit approval.


## M1 follow-up — USER32 diagnostic source-safety audit — 2026-12-31 21:10 +07:00

**Reviewed source baseline:** GitHub `main` `9999f7bf9550c4ce57f688c50465494802c0f71e`.  
**Review type:** read-only source and repository-tree inspection. No M1 runtime action.  
**Status:** current diagnostic is not suitable for non-mutating stage 1; do not trigger it.

### Source evidence

- `WindowsWorkerUser32InitRuntimeDiagnostic.cs` reads Window Station/Desktop names through `GetUserObjectInformationW(..., UOI_NAME, ...)` only. It does not capture `UOI_USER_SID`, security descriptors, or a correlated Worker token User/Logon SID pair.
- It invokes `LaunchDiagnosticSuspendedThenResume` with Node `--version` and an explicit desktop name.
- `LaunchDiagnosticSuspendedThenResume` delegates to the common launch core. The core uses `CREATE_SUSPENDED`, then performs process admission and resumes the child. Therefore the current diagnostic does not keep the process suspended for inspection.
- Its own PASS marker says `NODE_VERSION_ONLY;USER32_DLL_LOAD_NOT_INDEPENDENTLY_ASSERTED`. Node startup success/failure is not an isolated USER32 DLL test.
- `WindowsSupervisorServiceHost.cs` checks for the named global event `Global\\MysticOSSupervisor.User32InitDiagnosticProbe.20261231`; when present, it calls the runtime diagnostic, appends its output to `startup-diagnostics.log`, reports the exit code and sets service status to Stopped.
- Recursive repository-tree inspection found no dedicated test file for `WindowsWorkerUser32InitRuntimeDiagnostic`. The cleanup-retention smoke is not diagnostic-behavior or DACL-invariance coverage.

### Safety disposition

Do not create/signal the diagnostic event and do not start the service. The current implementation starts Node under the Worker token and lacks the required before/after security descriptor evidence. Explicit desktop avoids the documented NULL/empty desktop automatic permission grant, but by itself does not prove no other DACL or object-security mutation occurred.

### Correct stage-1 boundary

Implement a separate suspended-only path: explicit non-empty desktop; create suspended; Job Object assignment; inspect process/thread and station/desktop association; terminate without resume; observe exact process exit; compare before/after `UOI_NAME`, `UOI_TYPE`, `UOI_USER_SID` and security descriptors against the exact Worker token User/Logon SID. Any mismatch, mutation, or unresolved cleanup must fail closed and retain handles/session.

A later USER32 initialization test must be separate, use a minimal purpose-built executable rather than Node/Worker, and require separate explicit approval.

### Actions not taken

No event, service start, process launch, source edit, ACL or identity change, credential operation, or live capture occurred.


## Source follow-up — suspended-only Stage 1 snapshot and orchestration — 2026-12-31

**GitHub source baseline:** `main` at `5842dcbdcaf2e7cf3e1867daebb436e647766f45`.  
**M1 validation:** the source changes below have not yet been built on M1. The preceding thread-ID-only source commit was built successfully, but that PASS does not cover this Stage 1 implementation.  
**Runtime status:** Stage 1 command has not been invoked. No service start, Worker/Node execution, identity or ACL changes occurred.

### Added source path

- `WindowsUserObjectSecuritySnapshot.cs` is a read-only reader for the current Window Station and calling thread Desktop. It captures `UOI_NAME`, `UOI_TYPE`, `UOI_USER_SID`, Owner SID, Group SID, DACL SDDL and `GetSecurityDescriptorControl` control/revision values. It requests only OWNER, GROUP and DACL security information; SACL content is not read or claimed invariant.
- `WindowsWorkerTokenProvider.ReadVerifiedPrimaryTokenIdentity` returns the verified restricted primary token's User SID and exactly one Logon SID after the existing token policy checks.
- `WindowsJobSession.VerifyDiagnosticProcessMembership` checks the exact retained process handle's creation FILETIME, confirms that handle belongs to the exact Job Object and requires Job accounting TotalProcesses=1 / ActiveProcesses=1.
- `AdmittedProcess` now retains the native ThreadId alongside PID and creation FILETIME. The existing journal `ProcessSnapshot` schema is unchanged.
- `WindowsUserObjectStage1Diagnostic.cs` captures before/after object snapshots around a dedicated suspended-only launch, compares the complete captured records, terminates the exact process without resuming it, then requires the exact process fence and signaled Job Object.
- `Program.cs` exposes the explicit command `--windows-userobject-stage1-suspended-only <existing-journal-directory>`. The command is not wired into ordinary service startup or production launch.

### Safety and interpretation

The Stage 1 path calls the existing `LaunchDiagnosticSuspendedWithoutResume` wrapper with an explicit non-empty `lpDesktop`. The common launch core uses `CREATE_SUSPENDED`; its `resumeProcess=false` branch does not call `ResumeThread`. The process is terminated before its primary thread is resumed. The captured ThreadId is evidence metadata; no claim is made that this establishes USER32 DLL initialization.

Any snapshot read failure, missing object User SID, descriptor change, process-incarnation mismatch, Job membership/accounting mismatch, or unresolved cleanup fails closed. If cleanup cannot be observed, the session/registry and native process/Job handles remain retained rather than being disposed.

The object User SID fields and the Worker token User/Logon SID pair are recorded in the same diagnostic pass as separate identity observations; the implementation does not assume those values must be equal. Explicit desktop remains mandatory. No SACL content is queried.

### Validation boundary

The next permitted M1 action is a targeted Release build only. Do not invoke the Stage 1 command yet. Its invocation creates a Node process in the suspended state and terminates it without executing the primary thread; that runtime action remains separately gated. Stage 1, USER32 initialization, and production acceptance remain **OPEN / NOT PASS / PRODUCTION BLOCKED**.

## Source correction — verify the launched primary-thread Desktop — 2026-12-31

A read-only source review found that the first Stage 1 implementation used
`CaptureCurrent()` after process creation. That reads the Supervisor's calling
thread Desktop, not the suspended launch's primary-thread Desktop.

The Stage 1 snapshot now calls `GetThreadDesktop(process.ThreadId)` through
`CaptureForThread`, records the returned Desktop's name, type, associated user
SID and OWNER/GROUP/DACL descriptor fields, and requires the complete Desktop
snapshot to match the requested baseline before reporting PASS. The Window
Station snapshot remains read from the Supervisor process; the requested
`lpDesktop` explicitly names that station and the baseline Desktop.

This is source-level hardening only. The diagnostic was not invoked. The new
source requires a fresh targeted M1 Release build before any further decision.
Stage 1 runtime, USER32 initialization and production acceptance remain
**OPEN / NOT PASS / PRODUCTION BLOCKED**.

## M1 Stage 1 runtime attempt — suspended launch admitted; Desktop query and fence unresolved — 2026-12-31

**Source baseline:** `main` at `c12ceac2f20f438ab31cd9c2c2c59264dd9b417a`.  
**Operator-supplied M1 evidence:** Stage 1 runtime command was invoked once after explicit approval.

### Verified output and journal state

- Baseline Window Station/Desktop snapshot completed.
- Explicit non-empty desktop launch completed with `CREATE_SUSPENDED=TRUE`; no `ResumeThread` call occurred.
- PID `16144`, Thread ID `11668`, creation FILETIME `134432026298589341`.
- Exact Job membership was reported as `ACTIVE=1 / TOTAL=1`.
- The later read-only process check did not find PID `16144`.
- Journal records through `process-admitted` are present; the supplied journal tail contains no `job-fenced` event.
- Supervisor service remained Stopped and the installed service executable SHA-256 was unchanged.

### Disposition

The attempt is **not a Stage 1 PASS**. The process was admitted, but the target-thread Desktop lookup failed with `USER32_STAGE1_DESKTOP_HANDLE_UNAVAILABLE`, and the available journal does not contain a verified Job fence. The absence of the PID after the diagnostic process returned is consistent with the Job Object's kill-on-close backstop, but it does not establish that the diagnostic recorded exact-process termination and Job signaling.

The supplied error text did not include `Win32Exception.NativeErrorCode`. No root cause is assigned to the Desktop lookup failure.

### Source diagnostic correction

The read-only snapshot now includes the target Thread ID and Win32 error code in a failed `GetThreadDesktop` lookup. Stage 1 error handling reports the native error code and HRESULT, including for the final exact-process fence and handle-retention failure paths. A query-start marker binds the PID and Thread ID to the attempted Desktop lookup.

This is diagnostic-only source instrumentation. It does not change process launch flags, call `ResumeThread`, change ACLs, or start the service. A targeted Release build is required. Another Stage 1 runtime invocation requires separate explicit approval.

P1-A2 remains **OPEN / NOT PASS / PRODUCTION BLOCKED**.

## Source correction — suspended Desktop association and Job Object fence semantics — 2026-12-31

The approved one-time runtime retry produced:

- Worker process admitted into the expected Job Object: PID `15236`, Thread ID `4716`, `ACTIVE=1/TOTAL=1`.
- `GetThreadDesktop(4716)` returned NULL; the captured last-error value was `0`.
- The exact-process cleanup path proceeded through process-handle wait and Job accounting (`ActiveProcesses=0`), then timed out waiting for the Job Object handle (`WAIT_TIMEOUT=258`).
- No `job-fenced` journal record was written. The command returned failure and reported unresolved handle retention. The Supervisor service remained Stopped and the installed service binary was unchanged.

### Corrected interpretation

Microsoft's Thread Connection to a Desktop documentation describes Desktop assignment as part of the process's connection to its Window Station. The primary thread in this diagnostic was never resumed; therefore Stage 1 cannot require that the child thread has completed that connection or make `GetThreadDesktop(childThreadId)` a Stage 1 acceptance condition. The explicit non-empty `lpDesktop` value is recorded as the requested association. The before/after snapshots read the Supervisor's current Window Station/Desktop and compare their captured descriptors.

A separate Stage 2 diagnostic must inspect the actual Desktop from inside the purpose-built child after it has run sufficiently to connect to USER32. That remains separately authorized and must not use Node or the production Worker.

### Corrected Job fence contract

The prior cleanup implementation waited for the Job Object handle to become signaled after ordinary process termination. This was an invalid general completion condition: a Job Object is not guaranteed to become signaled merely because all associated processes exit normally. The diagnostic fence now requires:
- the exact retained process handle is signaled;
- Job accounting reports `ActiveProcesses=0` and the expected single historical process;
- the Job session identity and journal observation are recorded.

The Job Object's `KILL_ON_JOB_CLOSE` limit remains a containment backstop, not a normal process-completion signal. The source no longer waits on the Job handle as the fence criterion.

These changes correct source contracts only. They do not retroactively add a `job-fenced` event to the prior runtime journal. A fresh targeted M1 Release build is required. Any further runtime invocation requires separate explicit approval.

P1-A2 remains **OPEN / NOT PASS / PRODUCTION BLOCKED**.

## Stage 2 source design — isolated USER32 initialization probe — 2026-12-31

**Status:** source implementation added; M1 build and runtime have not been performed. Stage 2 runtime remains separately gated and is not authorized by the prior Stage 1 approval.

### Probe executable

A separate x64 .NET 8 framework-dependent single-file console application is added under `windows-user32-init-probe`. It is not the Supervisor executable, Node, or the production Worker bundle.

The probe:
1. Checks whether `user32.dll` is already mapped at managed entry using `GetModuleHandleW`.
2. Calls `LoadLibraryW("user32.dll")` from Kernel32. If not already loaded, this invokes USER32's `DLL_PROCESS_ATTACH`; if already loaded, successful startup means that process attach completed before entry.
3. Calls `GetProcessWindowStation` and `GetThreadDesktop(GetCurrentThreadId())` from its own running thread.
4. Reads `UOI_NAME`, `UOI_TYPE`, and `UOI_USER_SID` for both objects, validates object types/names against the exact explicit `lpDesktop` requested by Supervisor, and validates the returned SIDs.
5. Returns a structured 32-bit process exit code; no pipe, inherited handle, shared writable file, or ACL change is required.

Exit code 0 means USER32 was dynamically loaded by the probe and the object checks passed. Exit code 1 means USER32 was already loaded at managed entry and the object checks passed. Failure codes use prefix `0x55`, with a stage byte and low 16-bit Win32 error. A process startup exit of `0xC0000142` is reported separately as startup DLL-init failure; without Loader Snaps for this probe it does not independently identify the failing module.

### Supervisor orchestration

The separate `--windows-userobject-stage2-user32-probe` command:
- verifies the probe file's canonical path and SHA-256 before launch;
- validates deployment trust and the current Supervisor token;
- obtains the existing restricted Worker primary token and records its User/Logon SID;
- captures Window Station/Desktop Owner, Group, DACL and control state before launch;
- verifies the Supervisor and child Process Session IDs match before comparing same-name Station/Desktop snapshots;
- uses the existing explicit, non-empty `lpDesktop` and a dedicated Job Object;
- launches the purpose-built probe under the Worker token with `CREATE_SUSPENDED`, assigns the process to the Job, then calls `ResumeThread` once through the existing diagnostic launch method;
- reads the exact process exit code, captures the Supervisor Window Station/Desktop again, compares the captured descriptors, and fences the exact process using its process handle plus Job accounting;
- retains handles/session on unresolved cleanup.

No NULL/empty `lpDesktop`, service start, Node launch, production Worker bundle, capture activity, ACL edit, identity change or credential mutation is included.

### Interpretation limits

- A successful probe proves USER32 was loaded and the probe's own running thread could query its actual Window Station/Desktop and associated User SIDs. It does not prove Node startup will succeed; Node has a distinct loader/dependency graph.
- A `0xC0000142` before probe entry remains an unidentified process-startup DLL-init failure unless Loader Snaps independently identify USER32 for this probe.
- The .NET 8 apphost/runtime is itself part of the probe's startup dependency graph. This is intentionally isolated from Node but is not a native no-runtime C executable.
- Owner/Group/DACL/control are compared; SACL is not captured.
- The probe's process exit code communicates success/failure without a writable output file. Exact child object names are checked against the Supervisor-supplied expected names; object User SID values are validated as SIDs but are not emitted as raw child text.

### Next gates

1. Build the Supervisor Release apphost and publish the probe as a single-file x64 executable into a temporary output directory.
2. Place the probe executable at a canonical path readable/executable by the restricted Worker token, without changing any ACL; record its SHA-256.
3. Review both build outputs and the planned probe path.
4. Obtain separate explicit approval before invoking the Stage 2 command once.

P1-A2 remains **OPEN / NOT PASS / PRODUCTION BLOCKED**.
