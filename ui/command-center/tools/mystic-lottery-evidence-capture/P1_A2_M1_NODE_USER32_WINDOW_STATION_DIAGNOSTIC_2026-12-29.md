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

### Revised bounded probe

Before any Node startup attempt, use one controlled `CreateProcessWithTokenW` call with the existing Worker primary token and `CREATE_SUSPENDED`, targeting a harmless system executable. Do not resume the primary thread. Immediately before and after the API call, capture read-only security descriptors for the caller's current Window Station and the inherited Desktop; query the returned initial thread's Desktop by its thread ID; record the exact token User SID and Logon SID; then terminate and observe the suspended process through the existing Job Object. This isolates whether the API's documented permission addition is reflected in the actual object DACL and identifies the principal used, without running Node, Worker code, or capture logic.

This probe must not call `SetProcessWindowStation`, `SetThreadDesktop`, `SetUserObjectSecurity`, `SetUserObjectInformation`, or otherwise mutate any ACL. Do not run it until the dedicated diagnostic switch has been reviewed and separately authorized. No Worker/Node production launch is authorized by this documentation update.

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
