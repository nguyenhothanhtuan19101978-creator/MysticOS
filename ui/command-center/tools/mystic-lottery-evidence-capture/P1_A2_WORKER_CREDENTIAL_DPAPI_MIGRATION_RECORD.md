# P1-A2 — Worker credential migration to DPAPI LocalMachine

**Status: CREDENTIAL MIGRATION AND SUPERVISOR READ-PROBE PASS — P1-A2 STILL OPEN**

- Date: 2026-12-27
- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`
- Branch: `main`
- Source checkpoint: `51901b4c1e0f4480e133e930e1943a1d1d69fa6f`
- Machine: M1 (Windows 10 Pro x64; .NET SDK 8.0.428; Node v24.18.0)
- Runtime service state at end of operator verification: `Stopped`
- Worker process / Node bundle / capture: **NOT launched**

This record supersedes earlier P1-A2 handoff statements that the Worker credential Secret was missing or that a fake-only DPAPI probe was the active diagnostic path. Historical LSA investigation remains useful context, but the credential provider source has moved to the DPAPI store described below.

## 1. Decision and production path

The production Worker credential provider now reads:

`C:\ProgramData\MysticOS\Supervisor\worker-credential.dpapi`

The file contains ciphertext produced by Windows DPAPI with `CRYPTPROTECT_LOCAL_MACHINE` and `CRYPTPROTECT_UI_FORBIDDEN`. The Worker password is not embedded in source, configuration, command arguments, logs or documentation.

Production credential flow:

1. `WindowsWorkerCredentialStore.ReadPasswordBytes()` validates the existing Supervisor directory and the credential file DACL.
2. It reads the ciphertext and calls `CryptUnprotectData` in the Supervisor process.
3. It validates password byte length, UTF-16 shape and absence of NUL characters.
4. `WindowsWorkerTokenProvider.LogonWorker()` copies the password only into short-lived managed/unmanaged buffers and calls `LogonUserW` with `LOGON32_LOGON_BATCH`.
5. Buffers are zeroed in cleanup paths. The existing Worker identity, group, restricted-SID, privilege and integrity validation remains downstream in `AcquireRestrictedPrimaryToken()`.

The LSA Secret is no longer the production provider's read path. It remains present on M1 and was not deleted or modified.

## 2. File and directory security boundary

### Parent directory observed on M1

Path: `C:\ProgramData\MysticOS\Supervisor`

Operator-supplied readback:

- Owner: `BUILTIN\Administrators`
- DACL protected: `True`
- Reparse point: `False`
- ACE count: 3
- `NT AUTHORITY\SYSTEM`: FullControl
- `BUILTIN\Administrators`: FullControl
- `NT SERVICE\MysticOSSupervisor`: FullControl
- No Worker or BUILTIN\Users ACE was present.

The parent directory's existing ACL is used for directory traversal and controlled temporary-file creation. The credential file itself receives a separate explicit DACL; it does not inherit the Supervisor directory's broader service FullControl permission.

### Credential file DACL enforced by source

The migration code sets and validates a protected, non-inherited file DACL with exactly three explicit Allow ACEs:

| Principal | File permission |
|---|---|
| SYSTEM | FullControl |
| BUILTIN\Administrators | FullControl |
| NT SERVICE\MysticOSSupervisor | Read (+ Synchronize in the Windows file access mask) |

No Worker SID, BUILTIN\Users, Everyone or other principal is accepted. The file owner must be SYSTEM or BUILTIN\Administrators; the migration creates it with BUILTIN\Administrators as owner. Reparse-point files and an inherited/unprotected DACL are rejected.

The migration creates a temporary empty file, closes its creation handle, applies the restrictive DACL, validates it, writes ciphertext, flushes it to disk, and atomically moves it to the final path. If post-publication verification fails, it attempts to remove the new credential file. It does not modify the parent directory ACL.

**DPAPI LocalMachine security limitation:** machine-scope DPAPI does not by itself isolate users on the same computer. A local principal that can obtain the ciphertext may be able to decrypt it. The explicit file DACL is therefore a mandatory security control, not optional hardening.

## 3. Migration operation performed

Command:

```text
MysticOS.WindowsSupervisor.exe --windows-worker-credential-migrate-lsa-to-dpapi
```

The command requires an elevated local Administrator context. It:

1. Reads the existing LSA Secret `L$MysticOSLotteryCaptureWorkerCredential`.
2. Validates the password bytes without logging or displaying the value.
3. Protects those bytes with DPAPI LocalMachine.
4. Writes the ciphertext to the protected credential file.
5. Reads the new file back, unprotects it, and compares the resulting bytes with the original in constant time.
6. Zeroes temporary password/ciphertext buffers.

No password reset or credential re-entry was needed. The migration is designed to fail rather than overwrite an existing credential file.

## 4. M1 evidence supplied by the operator

### Release build

```text
Build succeeded.
0 Warning(s)
0 Error(s)
Time Elapsed 00:00:03.49
```

### Administrative migration

```text
WORKER_CREDENTIAL_LSA_READ=PASS
WORKER_CREDENTIAL_DPAPI_LOCALMACHINE_PROTECT=PASS
WORKER_CREDENTIAL_FILE_ACL=PASS
WORKER_CREDENTIAL_DPAPI_ROUNDTRIP=PASS
WORKER_CREDENTIAL_LSA_SECRET_PRESERVED=True
WORKER_CREDENTIAL_PLAINTEXT_LOGGED=False
```

### Read under the actual Supervisor service identity

The one-shot service diagnostic uses:

`Global\MysticOSSupervisor.WorkerCredentialStoreProbe.20261227`

The service checks the protected credential file and unprotects it under its actual service process token. The branch exits before deployment trust, Worker token acquisition, Node launch or capture.

Operator-supplied diagnostic log:

```text
[2026-12-27T12:29:48.0450762+00:00] stage=worker-credential-store-probe
WORKER_CREDENTIAL_PROBE_SIGNAL=EVENT_PRESENT_ACCESS_DENIED
WORKER_CREDENTIAL_FILE_ACL=PASS
DPAPI_LOCALMACHINE_UNPROTECT=PASS
WORKER_CREDENTIAL_PAYLOAD_VALID=PASS
WORKER_CREDENTIAL_VALUE_LOGGED=False
```

Operator's final markers:

```text
WORKER_CREDENTIAL_MIGRATION_AND_PROBE=PASS
LSA_SECRET_PRESERVED=True
SERVICE_STATE=Stopped
```

The service reports `Start-Service` as `ServiceCommandException` because this one-shot diagnostic branch deliberately sets the service to `Stopped` before the service can enter `Running`. The diagnostic log and final stopped state, not the PowerShell Start-Service exception alone, are the evidence for this read-probe. This was not a normal production startup attempt.

## 5. LSA history and rollback boundary

The previous LSA path repeatedly showed:

- Administrator could open and query the existing LSA Secret.
- Supervisor could open the Secret with query access but `LsaQuerySecret` returned `STATUS_ACCESS_DENIED (0xC0000022)`.
- The real Secret DACL was read back as protected with SYSTEM and Administrators FullControl and the Supervisor service SID query-only (`0x00000002`) ACE.
- A synthetic AccessCheck and an impersonation-token comparison did not explain the LSA denial.

The successful migration read under elevated Administrator proves that the existing Secret remained readable in the migration context. It does not repair the unresolved Supervisor-context LSA behavior.

The original LSA Secret is retained and was not deleted or rewritten. Treat it as preserved legacy material, **not as a proven immediately usable Supervisor rollback path**. Do not remove it until the DPAPI production path is accepted and an explicit retention decision is made.

## 6. Source files and source blob SHAs at the migration checkpoint

- `WindowsWorkerCredentialStore.cs`: `9c455c46771f68ae2a2cf49f693e66c506fb6629`
- `WindowsWorkerTokenProvider.cs`: `23e41429a1eaab8b1713c961375f50f4eb5b818c`
- `WindowsSupervisorServiceHost.cs`: `1c59bf7423beeb8be5231ee12538d9e332cebb1f`
- `Program.cs`: `45b59fcb783c35382da05945eb506944dfa71f8d`

Relevant source changes on `main`:

- `9c9d4ea63f81d718082565248fccf733e53af881` — add DPAPI Worker credential store and migration.
- `0f70eb2f82e5561b8eff7713bf8e4cc7781dced6` — production Worker provider reads from DPAPI store.
- `306abf197b393b2f2aba00e33b6f1e25f8a22837` — expose the elevated migration command.
- `9638d855736fd7298ea4ddb039c48aadc9c5469a` — Supervisor credential-store read probe.
- `ecd1082cae815925a85575c6ac2d82fd567c95c4` — remove the superseded fake-only DPAPI probe.
- `ce1591e8f38acfbed79606446fd85d1715f78bf6` — apply file ACL after closing the create handle.
- `51901b4c1e0f4480e133e930e1943a1d1d69fa6f` — recognize an inaccessible one-shot diagnostic event by its existence.

## 7. What is proven and what is not

**Proven on M1:** Release build; elevated read of the existing LSA Secret; DPAPI LocalMachine encryption; file ACL validation; migration round-trip equality; Supervisor-service file read; Supervisor-service DPAPI unprotect; payload validation; no plaintext logging; LSA Secret preserved; service returned to Stopped.

**Not yet proven:**

- `LogonUserW(LOGON32_LOGON_BATCH)` succeeds using the migrated DPAPI credential when called by the actual Supervisor service.
- `AcquireRestrictedPrimaryToken()` succeeds end-to-end with the DPAPI provider and all existing Worker token policy checks.
- The service completes deployment-trust verification and the full Worker startup/READY/control/publication lifecycle after the provider change.
- A Node Worker process was launched, and no `health`, `lottery.capture` or `xosomb.capture` command was run.

P1-A2 therefore remains **OPEN — NOT PASS — PRODUCTION BLOCKED**. Credential migration PASS is a bounded sub-result, not production acceptance.

## 8. Next controlled step

The next test should isolate credential-to-token acquisition under the actual Supervisor service identity:

1. Read and unprotect the DPAPI file.
2. Call `LogonUserW(LOGON32_LOGON_BATCH)`.
3. Verify the returned token's user SID, allow-listed groups, logon SID, restricted SID set, allowed privileges and Medium integrity.
4. Close the token and zero password buffers.
5. Return the service to `Stopped`.

This test must not create a Job Object worker process, launch Node, enter READY/control relay, or execute capture commands. Obtain separate authorization before starting any test that proceeds beyond this token-only boundary.

Do not reset the Worker password, modify its local account/group/user-right policy, change the credential file or parent DACL, or delete the retained LSA Secret as part of that next test.
