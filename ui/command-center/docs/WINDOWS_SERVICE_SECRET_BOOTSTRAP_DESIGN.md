# MysticOS Windows service secret bootstrap design

**Status:** recommended design, pending explicit approval and isolated implementation tests. This document is not an installation, account-provisioning, credential-provisioning, or ACL authorization.

**Scope:** MysticOS-FounderAuth and MysticOS-ZaloAuth on M2. Preserve two independent Windows services and two dedicated local service accounts. No shared service identity, secret file, private data directory, or lifecycle.

## 1. Source-backed runtime contract

The current Node entrypoints consume secrets from process environment:

| Secret | Founder Auth | Zalo Auth | Source constraint |
|---|---|---|---|
| MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY | Optional step-up | Optional step-up | Canonical base64url; decodes to at least 32 bytes |
| MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY | Optional step-up | Optional step-up | Same format; must differ from signing key |
| MYSTICOS_ZALO_APP_SECRET_KEY | — | Required | 16–1024 characters; used as HKDF input for PKCE-verifier encryption |

Step-up remains all-or-nothing. Founder requires both keys and its nonce DB path when enabled. Zalo requires both keys and its issuer URL when enabled. Where the cross-service protocol is enabled, the two keys must have identical logical values in both services, but each service receives its own protected payload copy.

The following are configuration, not DPAPI secret values: Zalo App ID, redirect URI, allowed origins, trusted proxy addresses, listener ports, DB paths, Founder credential-file path, identity-registry path, nonce DB path, and Zalo step-up issuer URL. They belong in a separate service-specific, non-secret configuration file with a read-only service DACL. Do not place them in a global machine environment.

The Founder credential file is a separate existing data object. The source stores a supported credential verifier record, not the original submitted credential. Do not duplicate it into the bootstrap payload or change its on-disk schema as part of this work. Its file and parent directory still require an explicit Windows DACL: FileFounderCredentialStore intentionally skips POSIX mode-bit enforcement on Windows. Founder session/nonce/identity SQLite data also require independently reviewed ACLs.

## 2. Recommended runtime shape

Use a small **console** bootstrap host (candidate: C# targeting .NET Framework 4.6.2, running on the already verified M2 .NET Framework 4.8.1 runtime) as WinSW's direct child:

~~~
Windows SCM
  └─ WinSW 2.15.0 (.NET Framework)
       └─ MysticOS.AuthServiceBootstrap.exe  [service account]
            └─ node.exe <absolute emitted ESM entrypoint>
~~~

The host is not a Windows service and does not replace WinSW. It performs only configuration validation, DPAPI unprotection, and direct Node process creation. Founder and Zalo use separate host configuration files and separate protected payload files. The host executable may be shared because it contains no service secret.

Do not introduce a .NET 8 or .NET 10 service host. The .NET 8 WinSW self-contained binary remains excluded. Confirm the proposed host target framework and reference-assembly restore in an isolated build before pinning it.

### Startup sequence

1. SCM launches the WinSW service under that service's dedicated local account. Account passwords remain entered through the separately approved interactive installation process; never place them in XML or arguments.
2. WinSW launches the host with only a fixed service-profile/config path and non-secret service identifier. Neither secret values nor DPAPI ciphertext go in arguments.
3. The host verifies the actual token SID against the expected service SID in its read-only profile. A mismatch fails closed.
4. The host opens only that service's DPAPI payload, verifies its file bounds and non-reparse path, and unprotects it using the machine DPAPI scope plus service-specific additional entropy.
5. The host validates payload version, service identifier, exact key allowlist, and source-level value constraints. Unknown keys, partial step-up configuration, invalid values, and cross-service payload use all fail closed.
6. The host constructs a minimal child environment from the service's non-secret config plus its own decrypted secret fields, then starts the absolute Node executable and absolute emitted ESM entrypoint directly. No shell, cmd.exe, tsx, or inherited interactive-administrator environment.
7. The host waits for Node to exit and propagates its exit code to WinSW. It does not independently restart Node or alter databases/credentials.

The child environment must contain only the explicitly allowed application variables and the minimum Windows runtime variables proven necessary (for example, SystemRoot, a constrained PATH, and service-private TEMP/TMP). Exclude inherited NODE_OPTIONS, NODE_PATH, interactive user variables, and all unlisted variables. This exact environment behavior must be tested; do not assume that clearing a .NET environment-variable collection necessarily means an empty native environment block.

### Shutdown ordering is part of the design

WinSW 2.15.0 defaults stopparentprocessfirst to true. Its parent-first stop calls the process-level Ctrl+C delivery for the WinSW-managed host before recursively processing descendants. The bootstrap host and Node child are deliberately kept attached to the same inherited console/process group. The host handles Console.CancelKeyPress by setting Cancel=true only while Node is running; the Ctrl+C event is also delivered to Node, whose existing SIGINT handler closes HTTP and SQLite resources. The host waits for Node, then exits normally, allowing SCM stop to complete.

The nested SCM attempt with stopparentprocessfirst=false is rejected by observed evidence: WinSW enumerated a console-associated descendant before Node, terminated that process first, then failed to attach to the Node console ("No process is on the other end of the pipe") and forcibly terminated Node without SIGINT. This is consistent with child-first traversal closing the shared console path before the Node handler can run. Do not use child-first ordering for this shared-console host design.

The proposed service XML must explicitly retain parent-first ordering and a bounded timeout:

~~~
<stopparentprocessfirst>true</stopparentprocessfirst>
<stoptimeout>5sec</stoptimeout>
~~~

Five seconds is only the mechanics-test value used in the isolated probe, not a production timeout approval. The production timeout must be separately set after measuring real Founder/Zalo shutdown and SQLite/WAL behavior. The host must launch Node as a console child in the inherited console/process group; no detached process, new console, shell intermediary, or separate process group.

The corrected nested process-tree configuration has not yet passed SCM acceptance. The previous run verified Node startup, synthetic secret/environment checks, and SQLite WAL initialization, but failed the signal gate. Its log showed WinSW stopping PID 13280 before Node PID 2356; Node then failed to attach to the console and was force-terminated. The v3.2 test package changes the XML to parent-first and checks the host's Ctrl+C deferral marker in the WinSW stdout log (not the wrapper debug log). Graceful SQLite close, timeout cleanup, and no-orphan behavior remain pending.

## 3. DPAPI payload and storage

### Scope candidate

Use ProtectedData.Protect/Unprotect with DataProtectionScope.LocalMachine, with a fixed, service-specific additional-entropy context such as:

- MysticOS|MysticOS-FounderAuth|SecretBootstrap|v1
- MysticOS|MysticOS-ZaloAuth|SecretBootstrap|v1

The entropy is domain separation and must not be described as a secret key. The decrypted payload is a bounded, versioned UTF-8 JSON object held only in memory; the persisted file contains a small versioned header plus the DPAPI ciphertext. Bind the payload to its service ID and schema version, and reject files intended for the other service.

**Important limitation:** Microsoft documents that LocalMachine DPAPI data can be unprotected by any process on the computer. It is machine-scoped encryption, not service-SID encryption. The per-service NTFS DACL is therefore a mandatory confidentiality boundary, not optional defense in depth. This design assumes local Administrators and SYSTEM are trusted recovery principals and does not claim protection against a local administrator or SYSTEM compromise.

CurrentUser DPAPI is not selected for this candidate because M2 has not yet demonstrated service-account profile loading, DPAPI master-key availability after service-account password rotation, or recovery behavior. Revisit it only with explicit tests; do not silently switch scopes.

### Per-service payload contents

- Founder payload: the two Founder step-up keys only when that optional feature is enabled. If step-up is disabled, the host supplies neither key.
- Zalo payload: the required Zalo App Secret Key, plus the same two step-up key values only when the optional Founder step-up integration is enabled.
- No payload contains local-account passwords, Founder credential-file content, SQLite data, cookies, OAuth tokens, session tokens, or non-secret paths/configuration.

The two payload files are separate and independently protected, even where they contain identical step-up key bytes. The service ID and entropy differ. The host applies an exact per-service allowlist; no arbitrary environment-variable names are accepted from a payload.

### File and directory ACL

Use separate directories under a controlled ProgramData root, for example:

- %ProgramData%\MysticOS\Services\FounderAuth\Secrets\payload.dpapi
- %ProgramData%\MysticOS\Services\ZaloAuth\Secrets\payload.dpapi

These are proposed paths only; final paths require review. Disable inherited broad ACEs. Grant the relevant service account SID read/traverse only on its own directory and read-only on its payload. Grant SYSTEM and local Administrators full control for platform recovery. Do not grant Founder access to the Zalo directory, Zalo access to the Founder directory, or either service account write/modify rights over its own ciphertext. Parent paths, service profiles, config files, binaries, and log destinations require their own least-privilege ACL review. Reject reparse-point path components and validate final paths before use.

The secret-provisioning tool is the only writer. It creates the destination with its restrictive DACL before writing, protects the secret bytes, writes ciphertext to a same-volume temporary file, flushes, atomically publishes the final file, and applies/validates the final DACL. It never writes plaintext or encoded DPAPI blobs to a terminal, transcript, log, command argument, environment file, repository, or temporary file.

## 4. Data and secret boundaries remain separate

- Founder credential verifier file, Founder identity registry, Founder session DB, and Founder step-up nonce DB remain Founder-owned private data objects with separate DACLs.
- Zalo authentication SQLite DB and WAL/SHM sidecars remain Zalo-owned. Its existing ACL helper applies to Zalo's own SQLite directory/database only; it does not secure the Founder credential, Founder DBs, or the shared identity registry.
- If Zalo step-up is enabled, Zalo receives only the explicitly approved read-only access to the Founder identity registry. It receives no access to the Founder credential file, session DB, or nonce DB. The registry's WAL/SHM sidecar availability and no-write behavior must be tested separately.
- Service account identities, secret files, runtime data, backups, and recovery procedures remain independent. SYSTEM/local Administrators are explicit platform recovery principals, not service identities.

## 5. Provisioning, rotation, and recovery

Provisioning is a separately authorized operator action after both local service accounts and their SIDs have been approved. Secrets are entered through a protected interactive prompt into an in-memory buffer. The provisioner validates formats and cross-service step-up key equality in memory, uses DPAPI LocalMachine to protect each separate payload, and reports only redacted success/failure status.

Rotation creates a new versioned payload, validates it under the intended service identity, atomically replaces the current ciphertext, and restarts only the service whose payload changed. Rotation of the shared step-up signing/service key pair is coordinated across Founder and Zalo in one approved maintenance window; do not allow one side to run an incompatible key set. Never auto-rotate after a crash or startup failure.

LocalMachine DPAPI ciphertext is not a portable cross-machine backup. The recovery plan must retain the original secret material in an independently controlled recovery system and re-provision/re-protect it on a replacement machine. Backing up only the DPAPI ciphertext is insufficient for machine migration. Backups of the Founder credential verifier and each SQLite database remain separate and require isolated restore tests.

## 6. Fail-closed behavior and log policy

Startup must fail before the Node listener opens when any of these conditions occurs: missing required payload, wrong service SID, wrong service ID/version, DPAPI failure, invalid DACL, unexpected reparse point, oversized/truncated/malformed payload, unknown key, partial step-up configuration, invalid secret format, config/source mismatch, missing Node/ESM artifact, or child-process creation failure.

Logs may contain service ID, stage name, stable error code, and child exit code. Never log secret values, decrypted JSON, environment values, ciphertext, cookies, OAuth codes/tokens, credential verifier content, or full exception data that may contain these values. No plaintext fallback, global environment fallback, or auto-regeneration is permitted.

## 7. Required isolated acceptance gates before any staging installation

1. Build the host in an isolated workspace against the selected .NET Framework target; verify binary metadata, reproducible config paths, and no secret material in the executable or repository.
2. Unit-test DPAPI round trip with synthetic values; wrong service entropy, wrong service ID, corruption, truncation, unknown fields, partial step-up configuration, and invalid key formats must fail closed.
3. Under the actual Founder service account, verify Founder payload read/unprotect succeeds and Zalo payload access fails. Reverse the test under the Zalo account. Verify a standard non-admin account cannot read either file. Confirm only SYSTEM/Administrators retain approved recovery access.
4. Verify host-to-Node environment is an exact allowlist; inspect child environment names, arguments, logs, crash diagnostics, and temporary files for secret leakage. Use synthetic secrets only.
5. Exercise the real nested tree WinSW → host → Node with stopparentprocessfirst=true: Node receives Ctrl+C first, closes HTTP and temporary SQLite/WAL resources, host exits, and SCM reaches stopped. Exercise a synthetic Node child that ignores Ctrl+C and prove WinSW terminates it after the timeout without orphaning the host or child.
6. Verify independent Founder and Zalo startup/stop/recovery; test Zalo read-only access to the Founder identity registry including WAL/SHM behavior without write access.
7. Test backup/restore, machine migration, secret rotation, service-account password rotation, and rollback using synthetic/staging data.

No production installation or real secret provisioning is allowed until the gates are complete and separately approved.

## 8. Current decision state

- Two independent Windows services and two dedicated local service accounts: **locked architecture**.
- WinSW 2.15.0 package integrity and direct Node SCM Ctrl+C/graceful/timeout mechanics: **verified in isolated tests**.
- LocalMachine DPAPI + mandatory per-service DACL + .NET Framework console bootstrap host: **recommended candidate, not yet approved or implemented**.
- Nested host-to-Node process tree and parent-first shared-console stop ordering: **candidate pending corrected SCM retest**.
- Service account names/SIDs, secret provisioning, service ACLs, payload paths, recovery custody, and production activation: **not authorized**.
- Manifest remains staging-inventory-only with installAuthorized=false and productionActivationAuthorized=false.


## 9. Source references

### MysticOS source on main

- Founder process contract: `ui/command-center/tools/founder-auth-server/start.ts`.
- Founder verifier persistence and Windows mode-bit behavior: `ui/command-center/tools/founder-auth-server/FileFounderCredentialStore.ts`.
- Zalo App Secret validation and startup contract: `ui/command-center/tools/zalo-auth-server/start.ts` and `ZaloAuthenticationHostPolicy.ts`.
- Zalo-owned SQLite DACL helper: `ui/command-center/tools/zalo-auth-server/SqliteStoragePermissions.ts`.
- Reserved service environment names and data-root ownership: `ui/command-center/config/windows-services.manifest.json`.

### Versioned upstream behavior

- Microsoft Learn, DataProtectionScope: https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.dataprotectionscope?view=netframework-4.8.1
- Microsoft Learn, DPAPI data-protection usage: https://learn.microsoft.com/en-us/dotnet/standard/security/how-to-use-data-protection
- WinSW 2.15.0 ProcessHelper stop-tree order: https://github.com/winsw/winsw/blob/944f999ca21ead4f0268f2934c6a704701565bba/src/WinSW.Core/Util/ProcessHelper.cs
- WinSW 2.15.0 default StopParentProcessFirst and stop timeout: https://github.com/winsw/winsw/blob/944f999ca21ead4f0268f2934c6a704701565bba/src/WinSW.Core/Configuration/DefaultSettings.cs
- WinSW 2.15.0 SCM stop invocation: https://github.com/winsw/winsw/blob/944f999ca21ead4f0268f2934c6a704701565bba/src/WinSW/WrapperService.cs
- WinSW 2.15.0 XML override parser: https://github.com/winsw/winsw/blob/944f999ca21ead4f0268f2934c6a704701565bba/src/WinSW.Core/Configuration/XmlServiceConfig.cs


## 8.1 Nested SCM mechanics test result — 2026-12-28

The isolated v3.3 M2 WinSW → bootstrap host → Node SCM acceptance **PASSED** under `NT AUTHORITY\LocalService` (test-only):

- Parent-first graceful stop: SCM `Stopped` in 1.33 s; Node graceful shutdown/SQLite recovery and exact temporary service uninstall passed.
- Parent-first timeout stop: Node logged that it received and intentionally ignored SIGINT; WinSW force-terminated the nested process tree; SCM `Stopped` in 5.87 s; SQLite recovery and exact temporary service uninstall passed.
- Aggregate markers: `NESTED_SCM_GRACEFUL_SQLITE_CLOSE=PASS`, `NESTED_SCM_TIMEOUT_FORCE_KILL=PASS`, `NESTED_SCM_NO_ORPHAN_PROCESS=PASS`, `NESTED_SCM_ALL_TESTS=PASS`.
- Earlier v3.2 timeout logs were also reconciled and the exact stopped test service uninstalled; evidence was retained.

This supersedes the earlier statement in §2 and §8 that corrected nested SCM acceptance was pending. Parent-first ordering is accepted for the isolated test topology only. The tested identity was built-in LocalService, not either production dedicated account. Actual service SID validation, cross-service DACL denial, real secret provisioning, production data ACLs, restore/rotation, and production activation remain unverified and separately gated. The five-second timeout remains a mechanics-test setting, not a production timeout approval. No production installation or provisioning is authorized.

## 8.2 M2 dedicated service-account provisioning and DACL probe status — 2026-12-28

The operator explicitly approved creation of two dedicated local service accounts and granting each `SeServiceLogonRight`. M2 output confirms:

| Role | Local account | SID | Enabled | Local Administrators |
|---|---|---|---|---|
| Founder | `MysticOSFounderSvc` | `S-1-5-21-3057113196-2164262938-3280137893-1022` | True | No |
| Zalo | `MysticOSZaloSvc` | `S-1-5-21-3057113196-2164262938-3280137893-1023` | True | No |

The corrected LSA `LsaOpenPolicy` access request allowed the `SeServiceLogonRight` grants to complete; both grants were reported PASS. This is actual M2 account/user-right provisioning, not merely a design proposal. The accounts are separate and neither was added to local Administrators.

The operator also explicitly authorized temporary SCM probe services under these identities, with synthetic-only fixture files and exact temporary-service cleanup. A first submitted PowerShell script did **not execute**: PowerShell rejected the script at parse time because `"$serviceName:..."` is an invalid variable interpolation. No probe-service or DACL acceptance result may be inferred from that attempt.

Two corrections are mandatory before re-running the probe:
1. Use `"${serviceName}:$($_.Exception.GetType().Name)"` (or format-string interpolation) in the cleanup error record.
2. Write each report under its role-specific writable directory, e.g. `Results\Founder\result.txt` or `Results\Zalo\result.txt`, not directly under `Results`.

Path-valued service arguments containing spaces must also be individually quoted in the SCM binary command line. The full corrected script has not yet been produced or verified.

**Current status:** account creation and service-logon-right assignment **PASS**; dedicated-account token SID and DACL probe **NOT RUN**; cross-service isolation and data-boundary acceptance **NOT VERIFIED**. The nested WinSW → host → Node process-tree mechanics result remains limited to the prior `LocalService` test identity.

These approved test identities do not authorize production service installation, genuine secret/DPAPI payload provisioning, production ACL/data changes, or production activation. Keep `installAuthorized=false` and `productionActivationAuthorized=false`. Preserve the two-service/two-account architecture and do not broaden access to make a probe pass.

## 12.12 M2 dedicated Founder/Zalo service-identity DACL probe — 2026-12-29

The approved synthetic-only SCM probe was executed from elevated Windows PowerShell on M2. The operator supplied these results:

- Founder: `Founder_TOKEN_AND_DACL=PASS`; token SID `S-1-5-21-3057113196-2164262938-3280137893-1022`; role report `OVERALL=PASS`.
- Zalo: `Zalo_TOKEN_AND_DACL=PASS`; token SID `S-1-5-21-3057113196-2164262938-3280137893-1023`; role report `OVERALL=PASS`.
- Aggregate `SYNTHETIC_DACL_PROBE=PASS`.
- `MysticOSFounderDaclProbe_REMOVED=PASS`.
- `MysticOSZaloDaclProbe_REMOVED=PASS`.

The aggregate probe covered the script's intended filesystem allow/deny matrix: own synthetic payload readable and immutable, cross-service payload denied, Founder-only credential/session/nonce fixtures inaccessible to Zalo, Zalo-only synthetic database plus WAL/SHM fixtures inaccessible to Founder, and the synthetic Founder identity registry readable by Zalo but not writable by Zalo. This is an acceptance of the tested NTFS access matrix under the two actual service-account token SIDs. It does not prove DPAPI interoperability with real secrets or validate real SQLite database behavior.

Evidence directory retained on M2:
`C:\ProgramData\MysticOS Synthetic DACL Probe e3be2bdbcbd84be0a895c460d0f407be`.

The output confirms both SCM service entries were removed. A separate no-orphan process audit was not included in the supplied output and remains **NOT REPORTED**.

This closes the dedicated-account identity/DACL synthetic gate only. It does not authorize or prove production DPAPI payload creation, real secret provisioning/rotation, production directory ACLs, service installation/activation, OAuth callback/TLS/proxy readiness, Founder↔Zalo linking, real SQLite shutdown/recovery, backup/restore, or live traffic. Keep both authorization manifest flags false.

## 12.13 M2 synthetic probe report and orphan-process audit — 2026-12-29

The follow-up was read-only and did not rerun the probe:

- Founder report re-read: expected dedicated SID `S-1-5-21-3057113196-2164262938-3280137893-1022`, `OVERALL=PASS`, zero failure lines.
- Zalo report re-read: expected dedicated SID `S-1-5-21-3057113196-2164262938-3280137893-1023`, `OVERALL=PASS`, zero failure lines.
- `PROBE_SERVICES_ABSENT=PASS`: neither exact temporary SCM service remains.
- `PROBE_PROCESS_ABSENT=PASS`: no probe executable process remains associated with the evidence root and no candidate had an unverifiable process identity.

This supersedes section 12.12's contemporaneous note that the separate no-orphan process audit was not yet included. The synthetic identity/DACL and temporary SCM/process cleanup acceptance is now **PASS**.

Evidence remains at `C:\ProgramData\MysticOS Synthetic DACL Probe e3be2bdbcbd84be0a895c460d0f407be`. No service/probe rerun, production secret operation, production ACL change, or production activation occurred. Real DPAPI payload interoperability, SQLite engine/recovery behavior, production service readiness, OAuth, backup/restore and live traffic remain separate open gates.
