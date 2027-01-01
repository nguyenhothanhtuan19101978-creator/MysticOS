# P1-A2 — Node production composition and Windows broker contract

> ## Latest architecture decision amendment — 2027-01-01
> **Approved direction; implementation and M1 service reconfiguration are NOT DONE.** This amendment supersedes conflicting earlier decisions below, including the separate `MysticLotteryWorker` principal, restricted-token launch, WorkerCommand named-pipe command transport, and the corresponding ID-01 through ID-06 target policy. Historical evidence and prior provisioning records remain intact.
>
> 1. **Supervisor identity:** configure the `MysticOSSupervisor` Windows service to log on as `BUSADMIN\pc`. The Node child is created by the Supervisor under that service process's security context and therefore uses the same account identity. This does not mean the service receives or shares the currently interactive logon session's exact token, profile, session ID or desktop; SCM service logon remains a distinct service process context.
> 2. **Worker launch:** the production Worker no longer uses `MysticLotteryWorker`, `LOGON32_LOGON_BATCH`, the Worker credential provider, a restricted primary token, or `CreateProcessWithTokenW` for its launch. The intended production path is `CreateProcessW` under the Supervisor service token, preserving suspended creation, Job Object assignment, incarnation journaling, process verification and resume ordering.
> 3. **Command transport:** replace the WorkerCommand named pipe with bounded JSON-lines over redirected standard handles. Parent-to-child requests use child `stdin`; child `stdout` is protocol-only and carries readiness/response/fatal JSONL frames; child `stderr` is a separate diagnostic channel and must never be merged into protocol `stdout`. The native parent must use an explicit inherited-handle allowlist for exactly the child standard handles, close redundant handle copies, enforce bounded framing, and preserve EOF/drain/STOP semantics. No general handle inheritance is allowed.
> 4. **Publication transport:** retain the separate `MYSTICOS_OBJECT_PUBLICATION_PIPE` / Object Publication Pipe client-server path. It remains the only production object-publication boundary; no filesystem-write fallback is introduced. Its DACL and client authentication must be re-reviewed for the fact that Supervisor and Node now share an account SID; admission must still bind to the exact admitted child process incarnation, not merely trust any process running as `BUSADMIN\pc`.
> 5. **Containment and launch profile:** keep the signed deployment manifest and SHA-256 checks, fixed Node/bundle/config/working-directory profile, minimal explicit environment, kill-on-job-close/no-breakaway policy, suspended launch, process-incarnation journal, readiness validation, bounded request protocol, graceful drain and exact-process fencing. Job Object containment is a lifecycle/fencing mechanism, not a substitute for the removed token-based security isolation.
> 6. **Security consequence and review gate:** Supervisor and Worker privilege separation is intentionally removed. A compromised Node process can exercise permissions available to the `BUSADMIN\pc` service token and may reach Supervisor journal, trust, signing or user data wherever the effective token and existing ACLs permit. Re-evaluate effective access to the journal, deployment Trust, signing-key custody, service-control/control-pipe resources, Data Root, object store and publication endpoint. Do not widen or rewrite any ACL as an assumed fix; report each denial or access path and require a separately scoped approval before permission changes.
> 7. **Service-account prerequisites:** SCM configuration, secure local credential entry, service-logon authorization, profile/environment behavior, and exact service-token groups/privileges/integrity remain to be verified on M1. Never put the account password in source, this document, chat, command-line arguments, environment variables or logs. Do not infer that using the `BUSADMIN\pc` account resolves the previous USER32/Window Station/Desktop issue; the service still runs in its service session unless separately proven otherwise.
> 8. **Preservation:** the new decision retires the dedicated Worker account/token as the target runtime design; it does not authorize deleting any already-provisioned `MysticLotteryWorker` account, credential, secret, ACL, directory, service or key material. Preserve existing artifacts until a separate inventory-backed cleanup approval.
>
> **Current source mismatch at approval time:** `WindowsSupervisorServiceHost.cs` still enforces `NT SERVICE\MysticOSSupervisor`, calls `AcquireRestrictedPrimaryToken()`, creates WorkerCommand and Publication endpoints, and launches with the Worker token. `WindowsJobSession.cs` has not yet connected production stdio handles to the no-token `CreateProcessW` path. `LotteryEvidenceCaptureSupervisorEntryPoint.ts` still selects WorkerCommand for production and only accepts injected streams in its test mode. `WindowsWorkerCommandPipeServer.cs` and `WindowsWorkerEnvironmentBlock.cs` still depend on the WorkerCommand/Worker SID design. No native source change, service configuration change, service start, Worker launch, ACL change or credential operation is implied by this decision amendment.

---

**Status:** Node composition and JSON-lines worker protocol implemented on \`main\`; native Windows broker implementation and M1 acceptance remain OPEN.  
**Date:** 2026-12-24  
**Production:** **BLOCKED**  
**Host changes:** the Supervisor service and its journal-directory ACL were provisioned under separate explicit authorization. **Latest M1 read-only audit evidence supplied 2026-12-27:** `C:\ProgramData\MysticOS\LotteryEvidenceCapture` contains one directory `Data`; the four approved zone names (`control`, `state`, `audit`, `objects`) exist beneath `Data`, not directly beneath the outer path. Their DACLs are still unprotected and inherit the broad `BUILTIN\\Users: Write` ACE; no Trust directory, `objects\\sha256`, 256 shards, Worker account, batch logon right, LSA secret, worker ACL, or signing-key material has been provisioned.

## 1. Decision

Use one supervisor-owned Node process for the minimum Lottery Evidence Capture profile. That process composes both existing execution paths:

- \`LotteryEvidenceCaptureWorker\` for the general authorized Lottery Evidence Capture flow;
- \`XosombCaptureExecutionWorker\` plus its nested-only \`XosombCaptureExecutionAdapter\` for the XOSOMB flow.

Both paths share exactly one canonical quiescence coordinator, SQLite attempt ledger, append-only SQLite audit sink and Supervisor-side content-addressed publisher accessed through the dedicated worker-only publication pipe. The two HTTPS transports remain distinct and use the existing pinned-IP transport/network policy implementations.

The Node process is headless. It exposes no HTTP server, route, scheduler or background loop. In production it connects to the native Supervisor's authenticated WorkerCommand named pipe and uses that socket for the fixed JSON-lines command protocol. It does not use inherited stdin/stdout as a protocol transport.

This is a composition boundary, not authorization to enable live capture or deploy a Windows service.

## 2. Source implementation

The following source files are now on \`main\`:

- \`LotteryEvidenceCaptureProductionHost.ts\`: strict configuration parsing, Data Root/path checks, canonical coordinator bootstrap, shared adapter construction, both Worker instances and graceful in-process drain/close.
- \`LotteryEvidenceCaptureSupervisorEntryPoint.ts\`: \`--config <absolute-path>\` entrypoint, startup readiness frame and fixed JSON-lines protocol.
- \`LotteryEvidenceCaptureProductionHost.test.ts\`: synthetic composition, startup, close, configuration and fail-closed path tests.
- \`LotteryEvidenceCaptureSupervisorEntryPoint.test.ts\`: protocol dispatch, command allowlist, unknown-field rejection and host-close tests.
- \`lottery-capture-worker.vite.config.mjs\`: Node 24 ESM bundle profile.
- \`package.json\`: \`build:lottery-capture-worker\` script.

- WindowsObjectPublicationPipeClient.ts: fail-closed worker-side publication RPC adapter; production host requires MYSTICOS_OBJECT_PUBLICATION_PIPE and has no filesystem-write fallback.

The intended build output is:

\`\`\`text
ui/command-center/dist/lottery-capture-worker/worker.mjs
\`\`\`

The native runtime must use the installed x64 Node 24.18.x executable and this fixed bundle. The bundle path, Node executable path, release SHA-256 values and protected config path must come from a separately approved deployment manifest; none are inferred or embedded as M1 absolute paths in the source.

## 2.1 Signed deployment manifest v2

The approved deployment manifest is a strict JSON object with exactly these fields; unknown, missing or duplicate fields are rejected:

```json
{
  "schemaVersion": 2,
  "deploymentId": "capture-release-2026-12-27",
  "coordinatorSchemaVersion": 3,
  "participantManifestSchemaVersion": 3,
  "participantManifestDigest": "c3713bb5a5f3d2c0d4d0f1c7c81ae1252b2c8768cb2f39ac44607f582e466fbb",
  "nodeExecutablePath": "C:\\Program Files\\nodejs\\node.exe",
  "nodeExecutableSha256": "<64 lowercase hexadecimal characters>",
  "workerBundlePath": "D:\\MysticOS\\dist\\lottery-capture-worker\\worker.mjs",
  "workerBundleSha256": "<64 lowercase hexadecimal characters>",
  "configPath": "D:\\MysticOS\\config\\lottery-capture.json",
  "configSha256": "<64 lowercase hexadecimal characters>",
  "workingDirectory": "D:\\MysticOS"
}
```

The four path fields must be canonical absolute paths. The three artifact paths must be distinct. The three artifact SHA-256 values are mandatory lowercase 64-character hexadecimal digests over exact file bytes. The coordinator readiness tuple is fixed for this native source release: coordinator storage schema `3`, participant-manifest schema `3`, and participant-manifest digest `c3713bb5a5f3d2c0d4d0f1c7c81ae1252b2c8768cb2f39ac44607f582e466fbb`. The parser rejects any other tuple; an updated participant manifest requires a corresponding reviewed native source update and newly signed deployment manifest.

Before launch, the native verifier must reject missing files, reparse-point artifact files/directories, digest mismatches, unsupported readiness metadata and invalid working directories. The working directory must already exist and must not be a reparse point. Example paths are illustrative only; M1 values must come from its separately signed and approved manifest. No path or artifact digest is inferred or hardcoded into the service.

The manifest bytes are authenticated by the P1-A2 Ed25519 v2 detached attestation and independent trusted keyring. Signature verification includes strict schema validation; artifact-file digest verification is a separate mandatory pre-launch step. A valid signature alone does not prove that the referenced files still match their signed digests.

## 3. Minimal host configuration

Schema version 1 requires exactly these fields; unknown keys are rejected:

\`\`\`json
{
  "schemaVersion": 1,
  "dataRoot": "C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Data",
  "paths": {
    "coordinatorDatabase": "control/quiescence.sqlite",
    "attemptLedgerDatabase": "state/attempts.sqlite",
    "auditDatabase": "audit/events.sqlite",
    "objectStoreDirectory": "objects"
  },
  "limits": {
    "maxResponseBytes": 67108864,
    "timeoutMs": 30000,
    "leaseDurationMs": 60000
  },
  "identity": {
    "workerVersion": "capture-worker-v1",
    "policyVersion": "capture-policy-v1"
  }
}
\`\`\`

The absolute Data Root path shown above is the owner-confirmed P1-A2 selection. The numeric limits and identity version strings remain illustrative and require deployment review; the actual config file and signed deployment manifest have not yet been provisioned.

The host:
- requires the Data Root, object-store root and database parent directories to exist already;
- rejects relative-path traversal, absolute child paths and observed reparse points in the configured directory chains;
- requires the coordinator, attempt and audit database paths to be distinct;
- requires the coordinator to be in \`OPEN\` mode before the host is returned;
- does not create Data Root directories or mutate ACLs;
- does not include checkpoint signing or independent recovery anchoring without their separately provisioned trusted keys/providers;
- does not start the pointer-based \`LotteryEvidenceCaptureWorkerRuntime\`, whose verified live-pointer/recovery-pair prerequisites are not part of this minimal profile.

The object-store durability API must continue to report \`directoryEntrySync: not-provided\` and \`hostPowerLossDurability: not-proven\`. Process-crash tests do not upgrade those claims.

## 4. Node command protocol v1

Transport: one request per UTF-8 JSON line, one response per UTF-8 JSON line. The parent owns the pipes. The Node process processes requests sequentially and never accepts executable names, paths, shell commands, environment overrides, participant IDs or operation kinds from a request.

Startup frame:

\`\`\`json
{
  "protocolVersion": 1,
  "type": "ready",
  "processId": 1234,
  "supportedOperations": ["health", "lottery.capture", "xosomb.capture"],
  "coordinator": {
    "mode": "OPEN",
    "epoch": 1,
    "schemaVersion": 3,
    "participantManifestDigest": "<64-lowercase-hex>"
  }
}
\`\`\`

Allowed request envelopes (exact keys only):

\`\`\`json
{"protocolVersion":1,"requestId":"health-001","type":"health"}
{"protocolVersion":1,"requestId":"lottery-001","type":"lottery.capture","captureAttemptId":"attempt-001","request":{}}
{"protocolVersion":1,"requestId":"xosomb-001","type":"xosomb.capture","captureAttemptId":"attempt-002","input":{}}
\`\`\`

- \`requestId\`: ASCII identifier, at most 64 characters.
- \`captureAttemptId\`: ASCII identifier, at most 100 characters; durable idempotency remains owned by the existing Worker/ledger.
- `requestId` must be unique for the lifetime of one Node pipe session. Reuse is fatal before the duplicate command is dispatched; a session is capped at 65,536 requests.
- Maximum request frame: 8 MiB.
- UTF-8 decoding is fatal on malformed sequences.
- Unknown operation, extra envelope keys, bad identifiers or malformed JSON produce a fatal protocol response and no Worker dispatch.
- Capture errors return a sanitized code/message; stack traces, local paths and raw credential/config values are never included in JSONL responses.
- EOF is the graceful-stop signal. The host rejects new calls once closing starts, waits for all admitted capture promises to settle, then closes the ledger, audit database and coordinator.
- The Node process does not open a named pipe. Native Windows code owns pipe creation, client authentication, request framing and child-handle lifetime.

## 5. Native broker contract

The native service broker is the only supported launcher and transport owner.

### 5.1 Immutable launch profile

The broker may start only this profile:

\`\`\`text
Image:       <approved Node 24.18.x x64 node.exe>
Arguments:   "<approved worker.mjs>" --config "<approved config.json>"
Working dir: <approved command-center deployment directory>
Environment: minimal, source-controlled allowlist; no caller-supplied variables
Job:         current supervisor-owned Job Object, kill-on-close, no breakaway
I/O:         authenticated WorkerCommand named pipe; standard handles unused; no handle inheritance
\`\`\`

The broker must verify the executable, bundle and config against a signed deployment manifest and SHA-256 values before launch. No \`cmd.exe\`, PowerShell, npm, shell expansion or caller-provided executable/argument string is permitted. The Node executable, bundle and config are immutable launch-profile inputs, never fields in a request message.

### 5.2 Caller and worker security principals

The broker client principal decision is approved: **\`NT SERVICE\\MysticOSSupervisor\` is the sole broker client**, and the same Windows service process both hosts the named-pipe server and opens the client connection. This is an explicit same-process loopback over the real named-pipe transport, not a direct in-process dispatcher call or a synthetic ACL test. The pipe DACL and connection-time token checks must admit only the exact resolved Supervisor service SID for this client role; do not add another service, account or broad group.

The **worker principal** remains a separate least-privilege token for the Node process, distinct from the Supervisor authority identity and unable to read the Supervisor journal or signing-key material. The worker SID is still unresolved and must not be inferred, created or silently granted. The current M1 Data Root ACL does not grant the Supervisor SID a writer ACE.

The current \`WindowsJobSession.LaunchSuspendedThenResume()\` uses \`CreateProcessW\` with the supervisor process token and does not establish a separate worker security principal. Running Node under that same supervisor token is **not accepted as the default broker design**, because it would collapse the supervisor authority and worker trust boundary.

The initial token-provider design is now implemented in source, but is not yet accepted by M1 runtime evidence:

- `WindowsWorkerTokenProvider` reads the Local LSA secret `L$MysticOSLotteryCaptureWorkerCredential` through `LsaOpenSecret` with only `SECRET_QUERY_VALUE` (`0x0002`), then `LsaQuerySecret`. It opens the policy RPC context with zero requested policy rights and does not call `LsaRetrievePrivateData` or request `POLICY_GET_PRIVATE_INFORMATION`. The secret object's DACL is the authorization boundary for the query. The credential is never copied to a managed string, command line, environment variable or log.
- Approved secret object DACL: SYSTEM and BUILTIN\\Administrators Full Control; the exact resolved NT SERVICE\\MysticOSSupervisor SID receives only SECRET_QUERY_VALUE; the worker SID receives no access.
- The secret name contains no backslash and uses the L$ local-secret prefix. Secret creation, value storage and DACL provisioning remain a separately authorized administrative operation; source code only reads the already provisioned secret.
- Non-mutating API surface smoke: --windows-worker-lsa-api-smoke opens the local Policy RPC context with zero requested rights, probes a GUID-suffixed nonexistent Local secret with SECRET_QUERY_VALUE, and verifies that LsaQuerySecret rejects a null handle. It neither creates, queries nor changes any existing secret. This verifies API binding and the zero-right policy open only; it does not prove the real secret DACL or Supervisor service-token access.

### 5.2.1 Worker identity decision register — ID-02 through ID-06

The following worker identity policy is locked separately from provisioning. It does not authorize creation of the local account, assignment of user rights, LSA secret creation, or filesystem ACL changes.

| Decision | Locked policy | Source / acceptance boundary |
|---|---|---|
| **ID-02 — Account and ordinary group membership** | `MysticLotteryWorker` is a dedicated local standard user. Its only ordinary local group membership is BUILTIN\\Users. It is not a member of Administrators and is not permitted local interactive, console or Remote Desktop logon. gMSA/domain identity is excluded on standalone M1. | Runtime TokenUser/TokenGroups validation rejects Administrators and all unapproved groups; account creation and local-group/user-right readback remain pending. |
| **ID-03 — Worker/Supervisor separation** | Worker and Supervisor use distinct SIDs and tokens. Worker has no access to Supervisor journal, deployment signing key material, Trust inputs or service-control authority. Worker receives Modify only on the approved `control`, `state` and `audit` zones and Read & Execute on immutable `objects`. Supervisor receives no access to SQLite zones; its object publication is limited to the approved native publisher boundary. | DACL model is approved; M1 effective-access remediation/audit remains pending. |
| **ID-04 — Broker client SID allowlist** | The Supervisor control endpoint admits only the exact `NT SERVICE\\MysticOSSupervisor` SID for the approved same-process named-pipe loopback. The separate publication endpoint admits only the resolved Worker SID. SYSTEM is permitted for OS/service administration where specified by the endpoint contract; no Users, Everyone, Authenticated Users or interactive-user allowlist is permitted. | Control-pipe source exists; M1 descriptor smoke passed on 2026-12-27. Live same-process handshake under the installed service token and ServiceMain integration remain pending. |
| **ID-05 — Logon type and user rights** | Worker credentials are used only with `LOGON32_LOGON_BATCH`; do not load a user profile. Assign `SeBatchLogonRight` directly to the Worker SID. Assign `SeDenyInteractiveLogonRight` and `SeDenyRemoteInteractiveLogonRight` to the Worker SID so local console/interactive and RDP logon are denied. Do not grant `SeServiceLogonRight`. | Source calls `LogonUserW` with Batch logon and no profile load. Local Security Policy rights are not provisioned or read back on M1. |
| **ID-06 — Restricted primary token** | Create a restricted primary token. Ordinary TokenGroups must be exactly Everyone, Batch, Authenticated Users, Local account and BUILTIN\\Users, plus exactly one Windows logon SID; BUILTIN\\Users must be enabled. The restricted SID set must be exactly Worker SID + BUILTIN\\Users. The only retained privilege is `SeChangeNotifyPrivilege`; `SeImpersonatePrivilege`, `SeDebugPrivilege`, `SeBackupPrivilege`, `SeRestorePrivilege` and all others are absent. Integrity is exactly Medium, `S-1-16-8192`. | Source validates the exact group set, logon SID count, restricting SID set, privilege set and integrity before returning/accepting the worker token. The synthetic policy smoke verifies reject paths; actual account-token acceptance awaits Worker provisioning on M1. |

**Provisioning boundary:** ID-02 through ID-06 define the approved policy, not permission to apply it. The worker account/SID, local group membership, batch/deny rights, Worker filesystem DACLs, control pipe and actual restricted token remain unprovisioned or incompletely accepted on M1. Any failure must remain fail-closed.

**Status:** Node composition and JSON-lines worker protocol implemented on \`main\`; native Windows broker implementation and M1 acceptance remain OPEN.  
**Date:** 2026-12-24  
**Production:** **BLOCKED**  
**Host changes:** the Supervisor service and its journal-directory ACL were provisioned under separate explicit authorization. The production Data Root and its four empty zones (`control`, `state`, `audit`, `objects`) were also created under explicit authorization. Its inherited `BUILTIN\\Users: Write` ACE remains unresolved; no worker account, batch logon right, LSA secret, worker ACL, or signing-key material has been provisioned.

## 1. Decision

Use one supervisor-owned Node process for the minimum Lottery Evidence Capture profile. That process composes both existing execution paths:

- \`LotteryEvidenceCaptureWorker\` for the general authorized Lottery Evidence Capture flow;
- \`XosombCaptureExecutionWorker\` plus its nested-only \`XosombCaptureExecutionAdapter\` for the XOSOMB flow.

Both paths share exactly one canonical quiescence coordinator, SQLite attempt ledger, append-only SQLite audit sink and Supervisor-side content-addressed publisher accessed through the dedicated worker-only publication pipe. The two HTTPS transports remain distinct and use the existing pinned-IP transport/network policy implementations.

The Node process is headless. It exposes no HTTP server, route, scheduler or background loop. In production it connects to the native Supervisor's authenticated WorkerCommand named pipe and uses that socket for the fixed JSON-lines command protocol. It does not use inherited stdin/stdout as a protocol transport.

This is a composition boundary, not authorization to enable live capture or deploy a Windows service.

## 2. Source implementation

The following source files are now on \`main\`:

- \`LotteryEvidenceCaptureProductionHost.ts\`: strict configuration parsing, Data Root/path checks, canonical coordinator bootstrap, shared adapter construction, both Worker instances and graceful in-process drain/close.
- \`LotteryEvidenceCaptureSupervisorEntryPoint.ts\`: \`--config <absolute-path>\` entrypoint, startup readiness frame and fixed JSON-lines protocol.
- \`LotteryEvidenceCaptureProductionHost.test.ts\`: synthetic composition, startup, close, configuration and fail-closed path tests.
- \`LotteryEvidenceCaptureSupervisorEntryPoint.test.ts\`: protocol dispatch, command allowlist, unknown-field rejection and host-close tests.
- \`lottery-capture-worker.vite.config.mjs\`: Node 24 ESM bundle profile.
- \`package.json\`: \`build:lottery-capture-worker\` script.

- WindowsObjectPublicationPipeClient.ts: fail-closed worker-side publication RPC adapter; production host requires MYSTICOS_OBJECT_PUBLICATION_PIPE and has no filesystem-write fallback.

The intended build output is:

\`\`\`text
ui/command-center/dist/lottery-capture-worker/worker.mjs
\`\`\`

The native runtime must use the installed x64 Node 24.18.x executable and this fixed bundle. The bundle path, Node executable path, release SHA-256 values and protected config path must come from a separately approved deployment manifest; none are inferred or embedded as M1 absolute paths in the source.

## 2.1 Signed deployment manifest v1

The approved deployment manifest is a strict JSON object with exactly these fields; unknown, missing or duplicate fields are rejected:

```json
{
  "schemaVersion": 1,
  "deploymentId": "capture-release-2026-12-26",
  "nodeExecutablePath": "C:\\Program Files\\nodejs\\node.exe",
  "nodeExecutableSha256": "<64 lowercase hexadecimal characters>",
  "workerBundlePath": "D:\\MysticOS\\dist\\lottery-capture-worker\\worker.mjs",
  "workerBundleSha256": "<64 lowercase hexadecimal characters>",
  "configPath": "D:\\MysticOS\\config\\lottery-capture.json",
  "configSha256": "<64 lowercase hexadecimal characters>",
  "workingDirectory": "D:\\MysticOS"
}
```

All four paths must be canonical absolute paths. The three artifact paths must be distinct. The three SHA-256 values are mandatory lowercase 64-character hexadecimal digests over the exact file bytes. Before launch, the native verifier must reject missing files, reparse-point artifact files/directories, and digest mismatches. The workingDirectory must already exist and must not be a reparse point. These example paths are illustrative only; M1 values must come from its separately signed and approved manifest. No path or digest is inferred or hardcoded into the service.

The manifest bytes are authenticated by the existing Ed25519 attestation and trusted keyring contract. Signature verification includes strict schema validation; artifact-file digest verification is a separate mandatory pre-launch step. A valid signature alone does not prove that the referenced files still match their signed digests.
## 3. Minimal host configuration

Schema version 1 requires exactly these fields; unknown keys are rejected:

\`\`\`json
{
  "schemaVersion": 1,
  "dataRoot": "<pre-provisioned absolute Data Root>",
  "paths": {
    "coordinatorDatabase": "control/quiescence.sqlite",
    "attemptLedgerDatabase": "state/attempts.sqlite",
    "auditDatabase": "audit/events.sqlite",
    "objectStoreDirectory": "objects"
  },
  "limits": {
    "maxResponseBytes": 67108864,
    "timeoutMs": 30000,
    "leaseDurationMs": 60000
  },
  "identity": {
    "workerVersion": "capture-worker-v1",
    "policyVersion": "capture-policy-v1"
  }
}
\`\`\`

Values above are an example of the schema only, not an approved M1 configuration. Deployment must select and review actual limits and directories.

The host:
- requires the Data Root, object-store root and database parent directories to exist already;
- rejects relative-path traversal, absolute child paths and observed reparse points in the configured directory chains;
- requires the coordinator, attempt and audit database paths to be distinct;
- requires the coordinator to be in \`OPEN\` mode before the host is returned;
- does not create Data Root directories or mutate ACLs;
- does not include checkpoint signing or independent recovery anchoring without their separately provisioned trusted keys/providers;
- does not start the pointer-based \`LotteryEvidenceCaptureWorkerRuntime\`, whose verified live-pointer/recovery-pair prerequisites are not part of this minimal profile.

The object-store durability API must continue to report \`directoryEntrySync: not-provided\` and \`hostPowerLossDurability: not-proven\`. Process-crash tests do not upgrade those claims.

## 4. Node command protocol v1

Transport: one request per UTF-8 JSON line, one response per UTF-8 JSON line. The parent owns the pipes. The Node process processes requests sequentially and never accepts executable names, paths, shell commands, environment overrides, participant IDs or operation kinds from a request.

Startup frame:

\`\`\`json
{
  "protocolVersion": 1,
  "type": "ready",
  "processId": 1234,
  "supportedOperations": ["health", "lottery.capture", "xosomb.capture"],
  "coordinator": {
    "mode": "OPEN",
    "epoch": 1,
    "schemaVersion": 3,
    "participantManifestDigest": "<64-lowercase-hex>"
  }
}
\`\`\`

Allowed request envelopes (exact keys only):

\`\`\`json
{"protocolVersion":1,"requestId":"health-001","type":"health"}
{"protocolVersion":1,"requestId":"lottery-001","type":"lottery.capture","captureAttemptId":"attempt-001","request":{}}
{"protocolVersion":1,"requestId":"xosomb-001","type":"xosomb.capture","captureAttemptId":"attempt-002","input":{}}
\`\`\`

- \`requestId\`: ASCII identifier, at most 64 characters.
- \`captureAttemptId\`: ASCII identifier, at most 100 characters; durable idempotency remains owned by the existing Worker/ledger.
- `requestId` must be unique for the lifetime of one Node pipe session. Reuse is fatal before the duplicate command is dispatched; a session is capped at 65,536 requests.
- Maximum request frame: 8 MiB.
- UTF-8 decoding is fatal on malformed sequences.
- Unknown operation, extra envelope keys, bad identifiers or malformed JSON produce a fatal protocol response and no Worker dispatch.
- Capture errors return a sanitized code/message; stack traces, local paths and raw credential/config values are never included in JSONL responses.
- EOF is the graceful-stop signal. The host rejects new calls once closing starts, waits for all admitted capture promises to settle, then closes the ledger, audit database and coordinator.
- The Node process does not open a named pipe. Native Windows code owns pipe creation, client authentication, request framing and child-handle lifetime.

## 5. Native broker contract

The native service broker is the only supported launcher and transport owner.

### 5.1 Immutable launch profile

The broker may start only this profile:

\`\`\`text
Image:       <approved Node 24.18.x x64 node.exe>
Arguments:   "<approved worker.mjs>" --config "<approved config.json>"
Working dir: <approved command-center deployment directory>
Environment: minimal, source-controlled allowlist; no caller-supplied variables
Job:         current supervisor-owned Job Object, kill-on-close, no breakaway
I/O:         authenticated WorkerCommand named pipe; standard handles unused; no handle inheritance
\`\`\`

The broker must verify the executable, bundle and config against a signed deployment manifest and SHA-256 values before launch. No \`cmd.exe\`, PowerShell, npm, shell expansion or caller-provided executable/argument string is permitted. The Node executable, bundle and config are immutable launch-profile inputs, never fields in a request message.

### 5.2 Caller and worker security principals

The broker client principal decision is approved: **\`NT SERVICE\\MysticOSSupervisor\` is the sole broker client**, and the same Windows service process both hosts the named-pipe server and opens the client connection. This is an explicit same-process loopback over the real named-pipe transport, not a direct in-process dispatcher call or a synthetic ACL test. The pipe DACL and connection-time token checks must admit only the exact resolved Supervisor service SID for this client role; do not add another service, account or broad group.

The **worker principal** remains a separate least-privilege token for the Node process, distinct from the Supervisor authority identity and unable to read the Supervisor journal or signing-key material. The worker SID is still unresolved and must not be inferred, created or silently granted. The current M1 Data Root ACL does not grant the Supervisor SID a writer ACE.

The current \`WindowsJobSession.LaunchSuspendedThenResume()\` uses \`CreateProcessW\` with the supervisor process token and does not establish a separate worker security principal. Running Node under that same supervisor token is **not accepted as the default broker design**, because it would collapse the supervisor authority and worker trust boundary.

The initial token-provider design is now implemented in source, but is not yet accepted by M1 runtime evidence:

 local-secret prefix. Secret creation, value storage and DACL provisioning remain a separately authorized administrative operation; source code only reads the already provisioned secret.
- It calls `LogonUserW` with `LOGON32_LOGON_BATCH` and no profile load, resolves the local `MysticLotteryWorker` SID, and verifies the returned `TokenUser`.
- It rejects unexpected token groups; the approved ordinary membership is `BUILTIN\\Users` only, with the expected built-in batch/logon groups.
- It creates a restricted primary token with the worker SID and `BUILTIN\\Users` as restricting SIDs, removes every privilege except `SeChangeNotifyPrivilege`, sets Medium integrity (`S-1-16-8192`), then verifies the resulting token.
- The supervisor preflight now requires `SeImpersonatePrivilege` to be present and enabled; it does not enable or grant it. The observed M1 service token satisfies this requirement. The previous `SeIncreaseQuotaPrivilege` and `SeAssignPrimaryTokenPrivilege` requirements apply to the `CreateProcessAsUserW` path and are no longer required for the selected `CreateProcessWithTokenW` path.
- `WindowsJobSession` now has an explicit-token suspended-launch overload using `CreateProcessWithTokenW`. It requires a caller-built Unicode environment block, assigns the process to the Job Object, verifies the suspended process token, records the exact process incarnation, and only then resumes the primary thread. The no-token `CreateProcessW` overload remains for existing containment probes and is not an accepted production worker launch.

The service acquires and holds this worker token before opening the journal or reporting RUNNING. Account creation, `SeBatchLogonRight`, LSA secret creation/ACL, and worker filesystem ACL provisioning remain unperformed and unauthorized. Until those are separately provisioned, token acquisition must fail closed. The actual worker SID is resolved from the local account at runtime; no SID is guessed or embedded.

### 5.3 Named-pipe admission and process launch sequence

After those principals and their ACLs are approved, the broker sequence is fixed:

1. Open one versioned local named pipe with a DACL containing the exact resolved \`NT SERVICE\\MysticOSSupervisor\` service SID for the approved loopback client, plus only SYSTEM and any strictly required service identity ACE. No broad \`Everyone\`, \`Authenticated Users\`, \`Users\` or interactive-user ACE.
2. The Supervisor process opens a genuine client handle to that pipe and sends requests through the same framed transport used by the broker. For every connection, obtain the client PID from the pipe and require it to equal the current Supervisor service process ID; inspect the client token and verify the exact approved service SID in the appropriate token identity/group field as established by M1 token evidence. Do not assume the service SID is necessarily represented as TokenUser without verifying the actual token. A pipe name or PID alone is not authentication. This same-process loopback does not create a security boundary against compromise of the Supervisor process.
3. Accept only the fixed JSON-lines v1 envelopes above. Enforce frame limits, UTF-8 validation, exact field allowlists, serialized admission and bounded in-flight operations.
4. Ensure the coordinator is OPEN and the child is ready with the expected protocol version and participant-manifest digest before forwarding any capture request.
5. Create Node suspended using the approved worker token. Assign the process to the supervisor Job Object, verify handle-derived process incarnation and Job Object membership, persist admission evidence, then resume its primary thread.
6. The service owns the WorkerCommand server and retains its connected server stream. The Worker receives only the validated WorkerCommand pipe path and publication pipe path in its minimal environment, then connects as the admitted Worker principal. It never receives the Job Object handle, journal handle, service-control handle, signing-key handle or pipe-server handle.
7. Forward authenticated caller requests to the single Node process. Never spawn one Node process per request.
8. On STOP/SHUTDOWN, close broker admission first, wait for current dispatches, dispose the authenticated WorkerCommand server connection to deliver EOF to Node, then wait for the exact process handle. Node closes the production host in its finally path. If the bounded drain fails, close/terminate the Job Object and record the failed/incomplete outcome; never report a successful application drain.
9. Keep all pipe, process and Job Object handles private to the service. A failed token, SID, image, digest, assignment, readiness or protocol check fails closed before the worker can run.

### 5.4 Current native gap

The fixed worker environment block now supports the four base entries plus a Supervisor-generated publication endpoint. WindowsWorkerEnvironmentBlock.Create(pipePath) builds a Unicode double-null-terminated block containing MYSTICOS_OBJECT_PUBLICATION_PIPE, NODE_ENV=production, PATH=<Windows System32>, SystemRoot=<Windows directory>, and WINDIR=<Windows directory>. The four-entry overload remains only for the earlier environment smoke.

The current Windows service host still creates an empty Job Object and waits for STOP/SHUTDOWN. The following source slices are present but are not wired into that service lifecycle:

- WindowsObjectPublicationPublisher.cs validates canonical content keys and payload hashes, writes and flushes a same-directory temporary file, then performs an atomic no-overwrite rename. Collision handling verifies existing bytes and never replaces them.
- WindowsObjectPublicationPipeServer.cs creates a protected publication-pipe DACL for SYSTEM and the runtime-resolved worker SID, reserves the first server instance in its constructor, and checks client PID, retained process incarnation, restricted process token and impersonated user SID before publication.
- WindowsObjectPublicationPipeClient.ts validates key/hash/size, sends the exact v1 envelope and requires matching request ID and storage key. Production composition uses it instead of the local filesystem writer and fails closed when the publication path is missing.

Still outstanding:

- worker account, batch-logon right, Local LSA secret provisioning and exact secret-DACL/runtime acceptance on M1;
- exact Data Root ACL repair and effective-access proof; the current inherited BUILTIN\Users: Write ACE from C:\ProgramData still reaches the production Data Root, and the worker token includes BUILTIN\Users. The worker can therefore bypass the publication pipe through that inherited write permission. Do not start the pipe or provision the worker until this is separately remediated and verified;
- Supervisor has no approved writer ACE on the object tree, so the native publisher cannot yet be assumed to have filesystem write access;
- immutable signed deployment-manifest verification for Node, bundle and config;
- service lifecycle wiring that reserves the publication and WorkerCommand pipes before worker launch, passes their generated paths in the minimal environment, launches the exact restricted worker and starts the authenticated accept loops;
- the separate Supervisor control-pipe loopback, service-owned request producer/dispatcher and graceful WorkerCommand JSON-lines relay;
- broker end-to-end M1 tests covering launch, admission, publication, dispatch, EOF drain, stop race and crash recovery.

Therefore the publication components are partially source-implemented, while the **native broker remains unintegrated and unaccepted**. This is an explicit blocker, not a PASS.


### 5.5 Control loopback, WorkerCommand transport and request direction — 2026-12-27

This subsection makes the existing ID-04 same-process decision explicit and reconciles it with the already implemented Node WorkerCommand client. It does not change any SID allowlist or authorize an external control endpoint.

**Control loopback roles**

- `WindowsSupervisorControlPipeServer` owns the server endpoint. `ConnectLoopbackAsync` creates the paired client endpoint in the same Supervisor service process and authenticates the server-observed client PID plus the impersonated client SID.
- The `NamedPipeClientStream` is the service-owned internal control-producer side. The `NamedPipeServerStream` is the service-owned broker-dispatch side. Both streams remain in the Supervisor process; neither handle is inherited by Node or passed to the Worker.
- The service-owned producer writes the existing JSON-lines v1 health/capture requests to the client stream. The native dispatcher reads them from the server stream. Responses travel in the reverse direction. This is an internal same-process transport/identity check, not an externally callable named-pipe API.
- No desktop app, CLI, user process, Worker process, remote process or other service is currently approved as a control-pipe client. The DACL must not be widened to admit one. SCM STOP/SHUTDOWN remains the service-lifecycle control path; it is not a health/capture request transport.
- The actual service-internal request producer/call sites are not yet implemented or identified in the reviewed source. Until such a service-owned producer exists, there is no external source for health/capture requests. Do not invent one or add an HTTP/another named-pipe ingress as part of this slice.

**Command/data channel topology**

The approved request/response route is:

```text
service-owned control producer
  -> SupervisorControl NamedPipeClientStream
  -> SupervisorControl NamedPipeServerStream
  -> native bounded dispatcher
  -> WorkerCommand NamedPipeServerStream
  -> Node WorkerCommand socket client
  -> Node JSONL v1 entrypoint / production host
  -> response over the same WorkerCommand connection
  -> native dispatcher
  -> SupervisorControl server stream
  -> SupervisorControl client stream
  -> service-owned control producer
```

- The Supervisor creates the WorkerCommand server before launching Node and includes its generated path as `MYSTICOS_WORKER_COMMAND_PIPE` in the minimal Worker environment. The Node entrypoint connects to that path and uses the resulting socket for both input and output. The native server authenticates the connected PID, retained process incarnation, restricted Worker process token and impersonated Worker SID.
- The service consumes the Node `ready` frame from WorkerCommand before opening control-request admission. It must verify protocol version 1, the exact admitted Node process ID, the fixed supported-operation set (`health`, `lottery.capture`, `xosomb.capture`), coordinator mode OPEN, coordinator schema version and participant-manifest digest. The expected readiness values now come from signed deployment-manifest schema v2 (`coordinatorSchemaVersion`, `participantManifestSchemaVersion`, `participantManifestDigest`), parsed and constrained by `WindowsDeploymentManifest`; they are not read from the Node frame, Worker environment or control producer. The native source currently pins coordinator schema 3, participant-manifest schema 3 and digest `c3713bb5a5f3d2c0d4d0f1c7c81ae1252b2c8768cb2f39ac44607f582e466fbb`. The service lifecycle must pass the verified manifest's coordinator schema and digest into `RunRelayAsync`; this call site is not yet wired. M1 build and manifest/signature smoke for this schema v2 change are pending.
- Only after readiness is accepted may the dispatcher forward requests. It serializes dispatch (at most one in-flight request), validates strict UTF-8 JSON-lines v1 framing, the 8 MiB request-frame bound, exact command key sets, request/attempt ID patterns, per-session request-ID uniqueness and the 65,536-request session cap. The native relay bounds Node response frames at 65 MiB; it verifies protocol version and exact request-ID correlation before returning a response. The Node entrypoint independently repeats its own inbound envelope, size and request-ID checks. A fatal, malformed, oversized, mismatched-response or disconnected frame closes admission and fails the broker session closed.
- The response returned for a request must have protocol version 1 and the exact matching request ID. The dispatcher does not convert publication requests into control requests; object publication continues over the separate Publication pipe and its `object.publish`-only schema.

**Stdio and orderly stop**

- Production Node JSONL uses the authenticated WorkerCommand socket exclusively. `LotteryEvidenceCaptureSupervisorEntryPoint` now requires that endpoint outside the explicitly injected stream-test mode. Once connected, ready/request/response/fatal frames use that socket. If WorkerCommand connection fails before a socket exists, the entrypoint emits no JSONL to stdout/stderr and returns exit code 1; the native Supervisor must observe the exact process handle/exit code and record a protected startup diagnostic. `WindowsJobSession` deliberately leaves `STARTF_USESTDHANDLES` unset and all `hStd*` values zero; no Supervisor standard handle is deliberately inherited or exposed as a second transport. The inherited standard streams are not part of the production protocol and must not be used for command or response data.
- On STOP/SHUTDOWN, first close control-producer admission and stop accepting new requests. Finish and return the response for the one active dispatch, if any. Then dispose the WorkerCommand server connection to deliver EOF to Node. The Node JSONL loop ends, its `finally` closes the production host, and the process exits. The Supervisor waits on the retained exact process handle/incarnation.
- If EOF drain or process exit exceeds the bounded timeout, the Supervisor terminates/fences the Job Object, records an incomplete/failed drain outcome and never reports application drain success. Finally dispose both control-loopback endpoints and all remaining pipe/session resources.
- The `WindowsSupervisorControlPipeProtocol` source now contains strict request/ready/response validation, bounded JSONL framing and a serialized WorkerCommand relay method. Its in-memory protocol smoke is separate from a live pipe handshake. The signed readiness source is implemented in deployment-manifest schema v2, and the Node entrypoint now fails closed rather than falling back to stdio; M1 verification of these new source changes is pending. Still unimplemented/unaccepted: a service-internal request producer, ServiceMain ownership/invocation of the relay, launch of Node under the verified manifest, actual WorkerCommand connection/readiness, protected child-startup diagnostics, graceful EOF drain and stop-race tests. This subsection defines the routing contract and identifies the remaining gates; it does not claim a functioning service broker.


**M1 protocol validator evidence — 2026-12-27:** after source commit `03cb8a07ca95c2d65dfd1bbc2e4229b6e16a40cd`, the Release build completed with 0 warnings/errors and the operator ran `--windows-supervisor-control-protocol-smoke`. Request shapes, rejections, ready validation, response correlation, JSONL bounds and session limits all reported PASS. This is the synthetic validator/framing smoke in `RunSmoke`; it does not call `RunRelayAsync`, perform live pipe I/O, start Node, or prove EOF/STOP drain. The native service broker remains unintegrated and unaccepted.

## 6. Acceptance gates

Source-level acceptance:
- focused Prettier, ESLint and TypeScript project checks;
- \`LotteryEvidenceCaptureProductionHost.test.ts\`;
- \`LotteryEvidenceCaptureSupervisorEntryPoint.test.ts\`;
- Vite production bundle build;
- static checks that only the fixed entrypoint and two operation types are reachable.

M1 Windows acceptance (required before P1-A2 PASS):
- validate approved Node/bundle/config identities and Data Root profile;
- launch the worker suspended under the approved separate worker token;
- prove Job Object assignment and exact process incarnation before resume;
- prove Node ready handshake and both command dispatches through the native authenticated broker;
- prove rejected SID, wrong image/hash, malformed/oversized frame and unknown command cause no Worker side effect;
- prove close-admission/launch race, EOF drain and process-handle termination;
- prove supervisor crash recovery leaves no live admitted worker;
- verify the worker cannot read supervisor key/journal and only the approved Data Root scope is writable.

The separately authorized Supervisor service installation and journal ACL are already provisioned. This source/design milestone does not authorize worker-account creation, batch-logon-right assignment, LSA secret creation/access changes, worker filesystem ACL changes, Data Root changes or live capture. P1-A2 remains OPEN / NOT PASS; P1 remains OPEN / NOT PASS; production remains BLOCKED.

## 7. Ed25519 deployment-manifest verification primitive

The native Supervisor now pins `BouncyCastle.Cryptography` **2.7.0** and contains a fail-closed Ed25519 verifier in `WindowsEd25519SignatureVerifier.cs`. It uses Bouncy Castle's Ed25519 implementation rather than assuming Windows CNG/.NET 8 provides Ed25519.

The verifier contract is deliberately separate from the P5 release-provenance attestation envelope; it uses the same externally governed MysticOS Ed25519 keyring schema, but a P1-A2-specific detached manifest attestation:

- Each host deployment has its own independently protected public keyring trust input (M1 keyring and M2 keyring); a host must never load the other host's keyring or fall back to it.
- Each keyring root has exact keys `schemaVersion`, `keys`; schema version 1. Each key entry has exact keys `keyId`, `algorithm`, `publicKeyPem`, `status`, `notBefore`, `notAfter`, `verifyUntil`.
- Only Ed25519 SPKI PEM keys are accepted. Key IDs must be unique within each keyring; no more than one key may be active in a given host keyring. Revoked keys are rejected. Active/retired key validity and retired verification deadline are enforced using canonical UTC millisecond timestamps.
- The M1 and M2 keyrings must contain different host-specific public keys and distinct key IDs. A key ID may not map to different public keys across hosts.
- Attestation exact keys: `schemaVersion`, `attestationType`, `algorithm`, `keyId`, `manifestSha256`, `signature`.
- Attestation type: `mysticos-p1-a2-deployment-manifest-v2`; algorithm: `Ed25519`; signature is canonical base64 for exactly 64 bytes.
- Signed message bytes: UTF-8 `MysticOS P1-A2 deployment manifest v2\\nsha256:<lowercase-64-hex>\\n`, where the digest is SHA-256 of the exact deployment-manifest file bytes.
- The verifier rejects empty/non-object JSON manifests, digest mismatch, unknown/revoked/out-of-window keys, malformed envelopes and invalid signatures.

Smoke entrypoint: `--windows-ed25519-smoke`. It exercises RFC 8032 test vector 1, tampered-signature rejection, a signed-manifest round trip, manifest digest tampering and revoked-key rejection.

**Boundary:** this is the cryptographic verification primitive only. It is not yet wired to a fixed M1 manifest/keyring path, file inventory (Node executable, worker bundle and config), trusted-file ACL/reparse-point validation, or service startup. No keyring, deployment manifest, key, account, right or ACL has been provisioned. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED until those pieces and the broker E2E M1 acceptance are complete.


## 8. P1-A2 deployment manifest inventory contract — approved

This section records the approved design decision for the P1-A2 deployment-signing boundary. It defines a manifest contract; it does not provision trust material or authorize a production launch.

### 8.1 Signing key separation, per-host custody and keyrings — approved

- P1-A2 signing authority is separate from the P5 release-provenance signing authority. Never reuse P5 private-key material.
- **Decision B — independent host keypairs is approved:** M1 and M2 each hold a distinct P1-A2 Ed25519 keypair in separate host-local custody. “Key A” denotes the P1-A2 deployment-signing role, not one shared cryptographic keypair. The private keys are not copies of one another and are not synchronized, replicated, imported, or recoverable across hosts.
- M1 key ID remains `mysticos-p1-a2-deployment-ed25519-2026-01`. M2 uses the distinct key ID `mysticos-p1-a2-deployment-ed25519-m2-2026-01`. These are design reservations, not evidence that either key or keyring entry exists.
- Planned custody roots are host-local and independent: M1 `G:\\MysticOS-KeyCustody\\Private`; M2 `T:\\MysticOS-KeyCustody\\Private`. These paths are design references only; no key, directory, ACL, encryption or custody configuration is provisioned by this decision.
- Neither private key may be stored in this repository, a deployment directory, the Worker, or the Supervisor process. The broker may access only its own host's key through the separately reviewed local custody/provider boundary; private-key bytes must never be returned to the caller.
- Each host has an independent public keyring trust input, protected and provisioned separately from its deployment bundle. M1 must trust only the M1 public key; M2 must trust only the M2 public key. A host must not load the other host's keyring or use the other host's key as fallback.
- Keep the P1-A2 v2 detached attestation type and domain-separated signed message from Section 7. The keyring schema remains v1; per-host keyrings each permit at most one active key, with unique key IDs. The M1 and M2 public keys and key IDs must be distinct. Reusing the keyring schema does not make P1-A2 attestations interchangeable with P5 release provenance.
- The existing key ID and keyring design do not prove key generation, custody, ACLs, encryption, provider binding, or operational signing. Those remain separate approval and evidence gates.

### 8.2 Exact manifest schema v2 — absolute-path plus coordinator-readiness profile (approved)

The approved P1-A2 deployment manifest schema is v2. It retains the existing absolute-path artifact profile; do not migrate it to a relative-path `profile` + `artifacts[]` representation.

The JSON object has exactly these root keys:

- `schemaVersion`: integer `2`.
- `deploymentId`: non-empty ASCII identifier matching `^[A-Za-z0-9][A-Za-z0-9._-]{2,127}$`.
- `coordinatorSchemaVersion`: integer `3`; exact coordinator storage schema expected in the Node ready frame.
- `participantManifestSchemaVersion`: integer `3`; source-supported participant-manifest contract version.
- `participantManifestDigest`: exactly `c3713bb5a5f3d2c0d4d0f1c7c81ae1252b2c8768cb2f39ac44607f582e466fbb`, lowercase SHA-256 hex.
- `nodeExecutablePath`: canonical fully-qualified absolute path to the approved Node.js 24.18.x x64 `node.exe`.
- `nodeExecutableSha256`: exactly 64 lowercase hexadecimal characters.
- `workerBundlePath`: canonical fully-qualified absolute path to the production Node ESM `worker.mjs`.
- `workerBundleSha256`: exactly 64 lowercase hexadecimal characters.
- `configPath`: canonical fully-qualified absolute path to the production `config.json` consumed by the Node entrypoint.
- `configSha256`: exactly 64 lowercase hexadecimal characters.
- `workingDirectory`: canonical fully-qualified absolute path to the approved deployment working directory.

No additional root fields are allowed. Duplicate, missing or unknown fields, unsupported schema versions, wrong JSON types, empty identifiers, malformed digests, readiness tuples that differ from the native supported constants, and non-canonical paths are rejected. The three artifact paths must be distinct and none may equal the working directory.

The readiness expectations are trusted only because they are part of the exact manifest bytes authenticated by the independent Ed25519 v2 attestation and are additionally constrained to the native source-supported coordinator/participant-manifest tuple. The Supervisor passes these parsed fields to the ready-frame validator. It never adopts the digest or schema version reported by Node as the expected value. Any source change that intentionally advances the coordinator schema or participant manifest must update the native supported tuple, tests and this contract before a new signed deployment can be accepted.

The absolute paths and readiness expectations are signed manifest content. They are not accepted from pipe requests, command-line overrides, environment variables or worker configuration. Any path, artifact hash or readiness expectation change invalidates the detached signature.

### 8.3 Absolute-path and artifact verification

Before creating or resuming the worker process, the Supervisor must:

- Parse the manifest using the exact schema above and reject non-fully-qualified, non-canonical paths and control characters.
- Reject reparse-point artifact files and a reparse-point working directory.
- Open each artifact for read with sharing limited to readers, hash the opened file handle and compare SHA-256 with the signed manifest.
- Fail closed on missing files, access/sharing errors, reparse-point files, digest mismatch or invalid working directory.
- Verify the exact Node executable, worker bundle and config before launch. The launch must use the same verified absolute paths; do not accept a later path override.
- Treat the config as integrity-protected. Independently validate its strict schema and Data Root policy; a valid hash does not make an unsafe config acceptable.

The current implementation checks the final artifact file's reparse-point attribute and hashes through an opened handle. It does not yet prove that every ancestor directory is free of reparse points, bind the verified file identity to the subsequently launched image handle, verify byte lengths, or provide race-free protection against replacement between verification and launch. These are explicit remaining hardening items; the current smoke PASS must not be described as proving them.

### 8.4 Fixed trust inputs and startup ordering

The Supervisor obtains these trust inputs from separately protected, fixed locations, approved as:

- `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust\\deployment-manifest.json`
- `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust\\deployment-attestation.json`
- `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust\\ed25519-keyring.json`

These paths are constants in `WindowsDeploymentTrustLoader`; they are not caller-selectable. The loader rejects missing/empty/oversized files, reparse-point trust directory components and reparse-point trust files; it reads bounded file content through read-only handles. It also enforces the approved protected-DACL policy on the trust directory and each trust file: owner must be SYSTEM or BUILTIN\\Administrators; exactly three explicit allow rules are permitted; SYSTEM and BUILTIN\\Administrators receive Full Control; `NT SERVICE\\MysticOSSupervisor` receives Read & Execute on the directory and Read on files. Inherited rules, deny rules, duplicate/unknown principals, extra ACEs, and rights deviations are rejected. This validates ACL state only; it does not provision or modify ACLs. It verifies the detached Ed25519 attestation against the independent keyring, validates the strict absolute-path manifest, and verifies the three artifact SHA-256 digests and working directory before returning the manifest.

`WindowsSupervisorServiceHost.ServiceMain()` invokes this loader after validating the dedicated service identity and before worker-token acquisition, journal/session setup and `SERVICE_RUNNING`. Failure is fail-closed and is reported through the existing startup diagnostic path. The manifest result is currently verified but not yet used to construct a Node launch; worker orchestration remains a separate incomplete integration.

- deployment manifest JSON;
- detached P1-A2 attestation JSON;
- independent public Ed25519 keyring JSON.

Their absolute locations are Supervisor-owned deployment constants, not manifest fields, worker config, pipe request data, command-line arguments or environment variables. The keyring must be provisioned independently of the artifact paths in the manifest and must never be loaded from the deployment bundle.

Before the worker can be created or the service reports RUNNING, startup must complete in this order:

1. Validate the trust-input locations, file types, ACL policy and path components for reparse points.
2. Read and validate the independent keyring schema and key lifecycle.
3. Read the exact manifest bytes and attestation; verify the P1-A2 Ed25519 signature and manifest digest.
4. Parse the signed absolute-path plus coordinator-readiness manifest using schema v2.
5. Verify the Node executable, worker bundle and config hashes from the paths in that signed manifest.
6. Validate the worker token, launch profile and protected Data Root policy.
7. Create Node suspended under the approved worker token, assign it to the Job Object, verify process/token identity and only then resume it.
8. Require the JSONL v1 ready frame and compare its coordinator schema version and participant-manifest digest to the independently verified signed manifest before admitting capture requests.

Missing trust inputs, invalid ACLs, reparse points, unknown/revoked/out-of-window keys, malformed attestation/manifest, inventory mismatch, unsafe config, token failure or readiness mismatch must fail closed before capture dispatch. No unsigned fallback, bundled/test key or caller-selected trust path is allowed.

### 8.5 Approval boundary and current status

Approved:

- P1-A2 uses a dedicated Ed25519 signing key separate from P5 release signing.
- Reuse the existing MysticOS Ed25519 keyring schema v1.
- Reserved P1-A2 key ID: `mysticos-p1-a2-deployment-ed25519-2026-01`.
- Keep the implemented absolute-path manifest schema v2 exactly as specified in Section 8.2.
- The signed manifest binds the absolute paths and SHA-256 digests for Node, worker bundle and production config, plus the working directory, coordinator storage schema version, participant-manifest schema version and exact source-supported participant-manifest digest.
- The manifest, attestation and independent keyring are loaded only from separately protected fixed locations.

Not yet established or authorized:

- Generating/importing/provisioning the P1-A2 private/public key or production keyring entry.
- Signing or provisioning production manifest and attestation files.
- Provisioning the manifest, attestation and independent public keyring at the approved fixed locations.
- Provisioning or changing trust-file ACLs, service configuration, worker account/credential/logon rights, Local LSA secret value or secret-object DACL, Data Root ACLs or live-capture authorization.

The verifier and fixed-path ServiceMain gate are implemented and build/smoke-verified. Protected ACL validation and trust-material provisioning remain outstanding. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.

### 8.6 M1 artifact fingerprint observation — 2026-12-26

The following values were reported from a successful local M1 fingerprint audit. They are observations of the files at the time of measurement, not signed deployment metadata, not an immutable-file guarantee, and not approval of their paths as production deployment constants.

| Role | Observed path | Version / bytes | SHA-256 |
|---|---|---:|---|
| `nodeRuntime` | `C:\\Program Files\\nodejs\\node.exe` | Node `v24.18.0`; 92,534,088 bytes | `9a4eb5f1c29c6a2e93852ead46b999e284a6a5ca8bab4d4e241d587d025a52de` |
| `workerBundle` | `F:\\MysticOS-D-Backup\\MysticOS-Máy 1\\ui\\command-center\\dist\\lottery-capture-worker\\worker.mjs` | 303,981 bytes | `a40282ced0544b757726c11e2a2f1f89c5428f48c6feeed34805dd27d20b3490` |

The same audit reported no `config.json`, `manifest.json`, `attestation.json` or `keyring.json` under the three searched roots: `%ProgramData%\\MysticOS`, `%ProgramFiles%\\MysticOS` and `%LOCALAPPDATA%\\MysticOS`. This is limited to those roots and the filename search performed; it does not prove absence elsewhere.

Consequences:

- Two artifact fingerprints are known, but their final deployment-relative paths and protected deployment root are not approved.
- The production `workerConfig` artifact, its protected Data Root and trust-file locations remain unprovisioned/unidentified.
- Do not create or sign a three-entry manifest from this partial observation. Do not substitute the local/dev preflight config or Data Root.


## 9. Dedicated worker object-publication pipe — approved

This section records the approved separation between Supervisor control traffic and worker object publication. Source implementation has begun, but neither endpoint is integrated into the Windows service lifecycle or accepted on M1.

### 9.1 Two independent pipe endpoints

- **Control pipe:** reserved exclusively for the NT SERVICE\MysticOSSupervisor service process. It carries the existing health, lottery.capture and xosomb.capture control protocol. The service process hosts the server and connects through a genuine same-process named-pipe client handle. Its DACL and connection admission checks use the exact resolved Supervisor service SID and verify the connecting PID and token. This endpoint does not accept the worker SID.
- **Publication pipe:** a distinct versioned local named pipe, with a distinct pipe name, server instance, DACL, connection admission policy, framing limits and request schema. Its only client principal is the exact worker SID resolved from the provisioned local MysticLotteryWorker account at runtime and verified against the connected process token. It does not accept the Supervisor service SID, BUILTIN\Users, Authenticated Users, interactive users or any broad group.
- The publication pipe must not reuse the control-pipe ACL, authentication allowlist, command dispatcher or protocol envelope. A control request cannot invoke publication, and a publication request cannot invoke health or capture operations.
- If the worker account cannot be resolved, the restricted worker token cannot be verified, or the publication pipe cannot be secured to that exact SID, publication startup fails closed. No SID may be guessed, copied from another host, embedded as an M1 constant or substituted with a group SID.

### 9.2 Publication protocol v1

The worker-side immutable-store adapter sends one bounded UTF-8 JSON request per frame. The request has exactly these fields:

\`\`\`json
{
  "protocolVersion": 1,
  "requestId": "publish-001",
  "type": "object.publish",
  "key": "sha256/ab/<64-lowercase-hex>",
  "contentHash": "sha256:<64-lowercase-hex>",
  "bytesBase64": "<canonical-base64>"
}
\`\`\`

- The key must be canonical and its shard prefix must equal the first two digest characters.
- The publisher independently decodes the payload, recomputes SHA-256, and requires agreement among payload digest, contentHash and key.
- The decoded payload must be non-empty and no larger than the configured maximum object size. Encoded-frame limits must account for base64 expansion and reject oversized input before unbounded allocation.
- Request IDs are unique for one publication-pipe session. Unknown fields, duplicate IDs, malformed UTF-8/JSON, non-canonical base64, unsupported versions, invalid keys and hash mismatches fail closed without filesystem mutation.
- A successful response returns only the canonical storageKey; failures are sanitized and never disclose local paths or credentials.
- The pipe is single-purpose: no read, list, delete, replace, directory creation, arbitrary path, shell, executable, or control operation is exposed to the worker.

### 9.3 Publisher and object-store boundary

- Only the Supervisor-side publisher writes under the published objects tree. The worker-side Node object-store adapter becomes a publication client and has read-only access to already published objects where reads are required by existing workflows.
- The object root and its `sha256` child, plus all 256 two-hex shard directories (`00` through `ff`), are pre-provisioned. The runtime publisher never creates or removes directories. At initialization it requires every directory to exist, rejects reparse points on the object root/hash/shard directories, and validates each protected DACL against the exact principal/right set below. It revalidates the selected shard before each publication.
- Directory DACLs are protected and contain exactly four explicit Allow ACEs: SYSTEM Full Control; BUILTIN\\Administrators Full Control; the resolved worker SID Read & Execute; and the Supervisor SID with Traverse + Read Attributes + Read Permissions on the object root and `sha256`, with Create Files additionally on each shard. No inheritance, deny ACE, Owner Rights ACE, broad group or unknown principal is permitted. Directory owners must be SYSTEM or BUILTIN\\Administrators in production.
- The Supervisor therefore cannot create shard directories, list the object root or `sha256` directory, delete child entries, change directory DACLs or take ownership. It can create files only in an already provisioned shard. SYSTEM/Administrators own and administer the pre-provisioned directory tree.
- Each staging file is created with a protected security descriptor supplied through `CreateFileW` SECURITY_ATTRIBUTES: SYSTEM/Administrators Full Control; Supervisor receives only the temporary write, delete, READ_CONTROL and WRITE_DAC rights needed while the retained handle is open; Owner Rights is restricted to Read Permissions; the worker receives no ACE. After payload flush, the final object DACL is applied with `SetSecurityInfo` against that same retained file handle, then the file is atomically renamed without overwrite. The final object DACL remains SYSTEM/Administrators Full Control, worker Read & Execute, Supervisor Read, plus Owner Rights Read Permissions.
- The publisher validates the object root, `sha256` and each shard directory itself. Ancestor components above the object root (including the Data Root) must be provisioned and independently audited for reparse-point absence because the approved Supervisor identity has no Data Root ACE; the publisher does not attempt to read those ancestors.
- Existing objects are never overwritten. On collision, the publisher reads and hashes the existing object and succeeds only if it exactly matches the requested digest; otherwise it reports an integrity conflict.
- The worker SID must receive no create, write, delete, delete-child, owner, DACL-write or replacement right on the published object tree. The Supervisor SID receives no SQLite database access by virtue of this role.
- This is not the current M1 ACL state: the inherited BUILTIN\\Users: Write ACE from C:\\ProgramData reaches the Data Root, and the worker token includes that group. The Supervisor SID also lacks an object-tree writer ACE. The publication server must not be started and worker provisioning must remain blocked until the objects subtree has an explicitly isolated DACL, effective worker read-only access is proven, and Supervisor publish rights are proven. No ACL change is authorized by this source implementation.
- SQLite coordinator, ledger and audit writes remain in the Node worker under the worker SID. The publication pipe does not proxy database access.
- The existing durability declaration remains directoryEntrySync: not-provided and hostPowerLossDurability: not-proven until a Windows directory-entry durability primitive is implemented and independently verified.

### 9.4 Implementation status and acceptance

- **Source present:** native publisher, dedicated worker-only pipe server, Node publication client, protocol tests and the dynamic worker environment entry.
- **Not yet wired:** the service does not own/start the publication server, launch Node, pass generated pipe paths, start authenticated accept loops, or invoke the separate Supervisor control-pipe/WorkerCommand relay. The control-pipe source and descriptor smoke are recorded in Section 9.6; ServiceMain integration remains absent.
- **Not yet tested:** live Windows pipe admission under the installed service/Worker tokens, process/token mismatch rejection, end-to-end Node-to-native publication and service stop/drain behavior. The control-pipe descriptor-only smoke is separately recorded in Section 9.6.
- **M1 blocked:** source now enforces the approved pre-provisioned 256-shard layout and exact publisher DACL policy, but this is not an M1 ACL remediation. The worker account and LSA secret remain separate prerequisites; inherited BUILTIN\Users: Write remains effective on Data Root until separately remediated and audited. Do not provision the worker or start either pipe until the full ACL boundary is separately remediated and audited.

Worker account provisioning, batch-logon right, LSA secret, deployment signing trust and filesystem ACL changes remain separate prerequisites. This source work does not change any M1 account, right, secret or ACL. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.
## 5.5 M1 read-only Data Root audit — 2026-12-27

Latest owner-supplied M1 outputs establish this observed topology:

- Outer path `C:\ProgramData\MysticOS\LotteryEvidenceCapture`: owner `BUILTIN\Administrators`, unprotected DACL, no reparse point, five inherited ACEs; its sole top-level entry is directory `Data`.
- `Data` contains exactly four immediate child directories: `audit`, `control`, `objects`, and `state`. Its recursive inventory contains 4 directories and 0 files.
- `Data` and all four child directories have the same unprotected, canonical five-ACE DACL: inherited SYSTEM FullControl; inherited BUILTIN\Administrators FullControl; inherited CREATOR OWNER mask `268435456` with InheritOnly; inherited BUILTIN\Users ReadAndExecute; inherited BUILTIN\Users Write. All five directories are owned by BUILTIN\Administrators and are not reparse points.
- Since the complete `Data` subtree contains only those four child directories, `Data\\objects\\sha256` and the 256 object shards are absent (`0/256`). The outer fixed Trust directory is also absent. The local account `MysticLotteryWorker` is absent.

The four zone names are therefore present under `...\\LotteryEvidenceCapture\\Data`; previous checks made only against the outer path were path-level false negatives. The source contract uses a configurable `dataRoot` with `control`, `state`, `audit`, and `objects` as relative children, so `...\\LotteryEvidenceCapture\\Data` is structurally consistent with that layout, and the owner explicitly confirmed `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Data` as the approved absolute P1-A2 Data Root on 2026-12-27. This selection is a design/configuration decision only; the production config and signed manifest are not yet provisioned. Preserve the outer directory and the `Data` tree; do not delete, rename, move, or repurpose existing directories.

The inherited Users Write ACE reaches the four zones and is a hard blocker because the approved Worker token includes BUILTIN\\Users. No zone may be used, no Worker account/logon rights/LSA secret may be provisioned, and no publication pipe may be started until the exact Data Root is explicitly selected, its DACL is remediated under separate authorization, and effective access is verified for Worker and Supervisor identities. Trust absence independently prevents service startup. No ACL, directory, account, user right or secret was changed by these audits.

## 5.6 Owner-confirmed production Data Root — 2026-12-27

The owner explicitly confirms `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Data` as the official absolute Data Root for P1-A2. The existing `audit`, `control`, `objects`, and `state` directories are its retained child zones and are not to be renamed, moved, deleted, or repurposed.

This confirmation locks the path in the contract and config schema example. On 2026-12-27 the owner separately authorized and executed baseline DACL remediation on exactly these five existing directories: `Data`, `Data\\audit`, `Data\\control`, `Data\\objects`, and `Data\\state`. The M1 output reports protected DACL verification for all five, removal of broad Users ACEs, no inherited ACEs on the targets, unchanged parent DACLs, and preserved files. Worker ACEs remain pending the actual Worker SID. Exact access-mask readback and effective-access checks remain outstanding before object-tree provisioning, Worker account provisioning, user-right assignment, LSA secret provisioning, or pipe startup.

The fixed Trust path remains `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust`, outside the Data Root, and is still absent. Deployment config, signed manifest, attestation and public keyring remain unprovisioned.
## 5.7 M1 baseline DACL remediation — 2026-12-27

The owner explicitly authorized baseline DACL remediation limited to the five existing directories beneath the approved Data Root. M1 execution output confirms:

- Protected DACL verification passed for `Data`, `Data\\audit`, `Data\\control`, `Data\\objects`, and `Data\\state`.
- Broad `BUILTIN\\Users` ACEs were removed from the five targets; no inherited ACEs remained on the targets.
- The DACLs on `C:\\ProgramData` and the outer `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture` were read back unchanged.
- No files were present or deleted; no directory was created, moved, renamed or removed.
- Worker ACEs remain pending because `MysticLotteryWorker` and its SID are not provisioned.

The applied baseline is intentionally incomplete: `Data` has SYSTEM/Administrators authority only; `audit`, `control`, and `state` await Worker Modify ACEs; `objects` has its restricted Supervisor directory-access ACE and awaits the Worker Read & Execute ACE. The publisher's 4-ACE directory validator cannot pass until the Worker SID ACE is added to `objects`, `objects\\sha256`, and all shards. Trust provisioning is independent and still absent.

The initial remediation gate did not compare every final access mask to an exact numeric expected mask. A separate M1 read-only exact-readback gate subsequently verified all five directories: `EXACT_DACL_VERIFIED=Data/audit/control/state/objects` and `P1_A2_BASELINE_DACL_EXACT_READBACK=PASS`. It checked protected DACL, canonical order, Administrators owner, exact ACE count, explicit Allow type, no inheritance, exact inheritance/propagation flags, exact expected access masks, and exact allowed SID set. This closes exact baseline DACL descriptor readback, but does not replace Windows AccessCheck/effective-access tests under the eventual actual Worker and Supervisor tokens.

No change was made to `C:\\ProgramData`, the outer `LotteryEvidenceCapture` directory, existing directory contents, account database, user rights or LSA secrets. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.
## 5.8 Exact baseline DACL readback — M1 — 2026-12-27

Owner supplied successful output for a separate read-only verifier:

- `EXACT_DACL_VERIFIED=Data`, `audit`, `control`, `state`, `objects`.
- `P1_A2_BASELINE_DACL_EXACT_READBACK=PASS`.
- `POWERSHELL_SESSION_RETAINED`.

The verifier checked protected DACL, canonical order, Administrators owner, exact rule count (two ACEs on Data/audit/control/state; three on objects), Allow-only explicit ACEs, no inheritance, exact inheritance and propagation flags, exact expected access masks, and the allowed SID set. The expected principal set is SYSTEM and BUILTIN\\Administrators on Data and SQLite zones; objects additionally has only the exact Supervisor service SID with Traverse, Read Attributes, Read Permissions and Synchronize.

This is exact descriptor readback, not a Windows AccessCheck/effective-access test under the future Worker token. Worker ACEs remain pending the actual local Worker SID. The publisher's directory validator still requires the four-principal DACL on objects, sha256 and each shard; those entries are not yet provisioned. No Worker account, user right, LSA secret, Trust material or pipe was created by this step.

### 9.5 M1 execution evidence delta — 2026-12-27

This subsection supersedes the stale M1 provisioning statements in Sections 9.3–9.4 where they conflict with the owner-supplied execution evidence. It does not relax any publication-tree or production acceptance requirement.

- The local standard Worker account `MysticLotteryWorker` now exists on M1 with observed SID `S-1-5-21-3186558592-541748550-4220945294-1008`; its only ordinary local group membership is `BUILTIN\Users`.
- M1 readback confirms `SeBatchLogonRight` assigned, `SeDenyInteractiveLogonRight` and `SeDenyRemoteInteractiveLogonRight` assigned, and `SeServiceLogonRight` not assigned.
- Worker ACEs now exist on exactly `Data\audit`, `Data\control`, and `Data\state` (Modify), and `Data\objects` (Read & Execute). No Worker ACE exists on the Data Root. The five existing target DACLs remain protected; SYSTEM and Administrators Full Control ACEs remain; the restricted Supervisor ACE on `objects` remains.
- A real batch-logon Worker token test verified create/write/rename/delete in the three SQLite zones, listing `objects`, denial of object writes, and denial of Data Root listing/writes. It did not test reading an existing object file.
- These results do not provision the LSA secret, `objects\sha256`, the 256 shards, Trust material, or the Supervisor service. No actual Supervisor service token or effective Supervisor access has been verified.
- The publication server must remain stopped until the complete object tree and its exact DACLs are provisioned and validated, object-file read access is tested, Supervisor publish access is tested under the actual service token, and the signed deployment trust inputs are provisioned.
- The service still has no integrated Node launch, separate command/publication/control channel lifecycle, JSONL relay, ready-frame admission, or graceful drain/stop protocol.

Owner-supplied markers: `P1_A2_ID02_ID05_PROVISIONING=PASS`, `P1_A2_WORKER_ACL_READBACK=COMPLETE`, and `P1_A2_ID04_WORKER_EFFECTIVE_ACCESS=PASS`.

Do not repeat successful Worker provisioning, ACL remediation or effective-access tests. Do not store or request the Worker password. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.


### 9.6 Control-pipe source implementation boundary — 2026-12-27

The first isolated control-pipe source primitive is now present as `windows-supervisor/WindowsSupervisorControlPipeServer.cs`.

- The pipe name is generated per instance under the distinct `MysticOS.LotteryEvidenceCapture.SupervisorControl.v1.` namespace.
- The pipe is duplex, byte-mode, asynchronous and single-instance.
- Its protected DACL contains only an explicit Allow ACE for the exact derived `NT SERVICE\MysticOSSupervisor` service SID; no Worker SID, SYSTEM, Administrators, BUILTIN\Users or broad principal is added to this control endpoint.
- Construction requires the current process user SID to equal the exact service SID.
- The service process creates a genuine same-process `NamedPipeClientStream` connection. Before returning the connection, the server verifies `GetNamedPipeClientProcessId` equals the current process ID and verifies the impersonated client token user SID equals the exact service SID.
- `WindowsTrustAclPolicy.CreateServiceSid` is shared as the canonical service-SID derivation helper.
- `--windows-supervisor-control-pipe-smoke` checks the canonical service SID and exact protected DACL descriptor. This descriptor smoke is not a live pipe handshake test.

**Not implemented by this source slice:** control request authorization semantics, service lifecycle ownership, Node process launch, ready-frame admission from a live Node process, WorkerCommand/publication pipe orchestration, graceful drain/stop and end-to-end tests. The new endpoint is not yet called by `WindowsSupervisorServiceHost`. Do not treat this source slice as a functioning broker or start/install the service. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.


## 9.7 LSA secret access-mask correction — 2026-12-27

An audit against the Microsoft MS-LSAD protocol specification found that the original `WindowsWorkerTokenProvider.SecretQueryValue` constant was incorrectly set to `0x0001`. The protocol defines `SECRET_SET_VALUE = 0x0001` and `SECRET_QUERY_VALUE = 0x0002`. The earlier M1 API-surface smoke used a GUID-suffixed nonexistent secret and therefore did not establish the semantic correctness of this access mask.

The source now declares both values explicitly and the API-surface smoke fails closed unless they remain `SecretSetValue = 0x0001` and `SecretQueryValue = 0x0002`. Production `LsaOpenSecret` requests only `SECRET_QUERY_VALUE (0x0002)`. The intended secret-object DACL grants SYSTEM and BUILTIN\\Administrators Full Control, the exact Supervisor service SID only `SECRET_QUERY_VALUE (0x0002)`, and no access to the Worker SID.

The M1 LSA secret remains **MISSING**; no secret or secret DACL was created using the incorrect mask. Before provisioning, M1 must synchronize this source correction, rebuild the Supervisor, and pass the updated LSA API-surface smoke. Secret creation must use an administrative provisioning context with `POLICY_CREATE_SECRET`; setting the secret DACL is a separate, temporary administrative operation. The running Supervisor continues to request zero Policy-object rights and query-only access on the secret.

Reference: [MS-LSAD ACCESS_MASK for all objects](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-lsad/5ee8db78-5f0e-47b2-aba7-8447ff454e3b).


## 9.8 Worker credential store — DPAPI LocalMachine migration — M1 — 2026-12-27

**CREDENTIAL MIGRATION AND SUPERVISOR READ-PROBE PASS. P1-A2 REMAINS OPEN / NOT PASS / PRODUCTION BLOCKED.**

This subsection supersedes the stale credential provisioning/read-path statements in §9.5 and §9.7 where they conflict with the M1 evidence below. Earlier LSA diagnostics remain historical evidence; the production Worker credential provider now uses the DPAPI file store.

### Production credential path

- Credential file: `C:\\ProgramData\\MysticOS\\Supervisor\\worker-credential.dpapi`.
- Migration command (elevated local Administrator): `--windows-worker-credential-migrate-lsa-to-dpapi`.
- `WindowsWorkerCredentialStore.MigrateExistingLsaSecretToDpapi()` reads the existing `L$MysticOSLotteryCaptureWorkerCredential`, protects it with DPAPI `CRYPTPROTECT_LOCAL_MACHINE | CRYPTPROTECT_UI_FORBIDDEN`, writes ciphertext, checks the file ACL, unprotects it and compares the resulting password bytes against the source in constant time.
- `WindowsWorkerTokenProvider.LogonWorker()` now reads the file through `WindowsWorkerCredentialStore.ReadPasswordBytes()`, then preserves `LogonUserW(LOGON32_LOGON_BATCH)`. The existing Worker SID/group/restricted-SID/privilege/integrity policy remains in `AcquireRestrictedPrimaryToken()`.
- Password bytes are never printed or logged and temporary buffers are zeroed.
- The original LSA Secret remains present and unchanged. The old Supervisor-context LSA query denial was not fixed; LSA is no longer the production read path.

### ACL boundary

The parent directory `C:\\ProgramData\\MysticOS\\Supervisor` was read back on M1 as owner `BUILTIN\\Administrators`, protected DACL, no reparse point, exactly three ACEs: SYSTEM FullControl, Administrators FullControl and the Supervisor service SID FullControl. No Worker/Users ACE was present.

The credential file is separately protected with exactly three explicit Allow ACEs: SYSTEM FullControl, Administrators FullControl, Supervisor Read (+ Synchronize). Its DACL is protected, non-inherited, owner is SYSTEM or Administrators, and unknown/broad principals are rejected. The DPAPI LocalMachine ciphertext must remain protected by this ACL because any local principal who obtains machine-scoped ciphertext may be able to unprotect it.

### M1 evidence supplied by operator

Release build: **PASS**, 0 warnings, 0 errors.

Migration output:

- `WORKER_CREDENTIAL_LSA_READ=PASS`
- `WORKER_CREDENTIAL_DPAPI_LOCALMACHINE_PROTECT=PASS`
- `WORKER_CREDENTIAL_FILE_ACL=PASS`
- `WORKER_CREDENTIAL_DPAPI_ROUNDTRIP=PASS`
- `WORKER_CREDENTIAL_LSA_SECRET_PRESERVED=True`
- `WORKER_CREDENTIAL_PLAINTEXT_LOGGED=False`

Actual Supervisor service-context read probe:

- `WORKER_CREDENTIAL_FILE_ACL=PASS`
- `DPAPI_LOCALMACHINE_UNPROTECT=PASS`
- `WORKER_CREDENTIAL_PAYLOAD_VALID=PASS`
- `WORKER_CREDENTIAL_VALUE_LOGGED=False`
- Final markers: `WORKER_CREDENTIAL_MIGRATION_AND_PROBE=PASS`, `LSA_SECRET_PRESERVED=True`, `SERVICE_STATE=Stopped`.

The one-shot diagnostic deliberately exits before the service enters Running; therefore PowerShell may report `Start-Service` as `ServiceCommandException` while the diagnostic log records PASS and the service returns to Stopped. This is not evidence that the DPAPI read failed.

### Acceptance boundary / next step

This evidence proves migration round-trip and Supervisor service-context file read/unprotect only. It does **not** yet prove `LogonUserW(LOGON32_LOGON_BATCH)` using the new file, `AcquireRestrictedPrimaryToken()` end-to-end, Node Worker launch, Worker READY/control/publication relay, graceful shutdown or live capture.

Next controlled test: execute credential-to-Worker-token acquisition under the actual Supervisor identity, validate the existing Worker token policy, close the token and return to Stopped. Do not launch Node or capture during that test; obtain separate authorization before crossing the token-only boundary.

Detailed evidence and source references: [P1_A2_WORKER_CREDENTIAL_DPAPI_MIGRATION_RECORD.md](./P1_A2_WORKER_CREDENTIAL_DPAPI_MIGRATION_RECORD.md).

<!-- P1-A2-M1-TOKEN-DIAGNOSTIC-2026-12-27 -->
## 9.9 M1 actual Worker token acquisition evidence and unresolved SID policy — 2026-12-27

This section supersedes the token-only next-step expectation in §9.8. It does not relax the broker identity contract, authorization allowlist or production gate.

### Source and synthetic policy verification
The local primary-group check reads TokenPrimaryGroup and requires the Worker account-domain SID plus RID 513; the primary group must also be present in TokenGroups. The .NET SID construction uses the string SID representation. A diagnostic-only path records TokenUser, TokenPrimaryGroup, TokenSessionId, TokenStatistics.AuthenticationId and TokenGroups SID/Attributes.

M1 synchronized the exact GitHub blob, built Release (0 warnings, 0 errors), and passed synthetic policy smoke for group allowlist, exact restricting SID set, privilege allowlist and Medium integrity.

### Actual acquisition result
The real Supervisor-context token-only probe still fails closed:
WORKER_TOKEN_ONLY_PROBE=FAIL:UnauthorizedAccessException:WORKER_TOKEN_UNAPPROVED_GROUP:S-1-2-1

Observed token:
- Worker SID S-1-5-21-3186558592-541748550-4220945294-1008; primary group RID 513.
- Token SessionId 0; AuthenticationId 0x000000000234959E; TokenGroups count 12.
- S-1-2-0 Local, S-1-2-1 Console Logon, S-1-5-15 This Organization and S-1-5-64-10 NTLM Authentication are enabled (0x00000007).
- Logon SID S-1-5-5-0-37000605 has Attributes 0xC0000007; Medium integrity SID S-1-16-8192 has Attributes 0x00000060.
- Event 4624 correlation matched AuthenticationId 0x000000000234959E to TargetLogonId 0x234959E; event type 4, Logon Process Advapi, Authentication Package Negotiate. Five Worker events in seven days were all type 4. M1 reports PartOfDomain=False, Domain=WORKGROUP.

### Policy disposition
- Preserve fail-closed behavior. Do not add Console Logon, Local, This Organization or NTLM Authentication to the authorization-group allowlist as a shortcut.
- Classify authorization groups, primary group, logon SID, authentication identity and integrity SID separately. Validate special SID semantics and access-check impact before any policy change.
- Microsoft documents S-1-2-0 as Local and S-1-2-1 as Console Logon. It documents S-1-5-15 as This Organization, included only with Active Directory accounts and added by a domain controller. Its presence is unexplained on this WORKGROUP machine.
- Authentication Package Negotiate plus the NTLM Authentication SID is consistent with NTLM, but the supplied 4624 fields do not independently identify the negotiated package.

### Acceptance boundary
Build and synthetic policy smoke PASS do not prove real restricted-token acquisition. No Worker process was created; Node was not launched; no capture ran. Service returned to Stopped. No account, credential, ACL, user-right or service configuration changed.

P1-A2 remains OPEN — NOT PASS — PRODUCTION BLOCKED. Next task is read-only investigation of special SID provenance and a justified token-policy contract. Worker launch and live capture require separate authorization.
<!-- P1-A2-M1-TOKEN-POLICY-CLASSIFICATION-2026-12-28 -->
## 9.10 M1 Worker token SID-classification policy correction — 2026-12-28

This section supersedes the open special-SID classification action in §9.9 only for source policy design and synthetic validation. It does not supersede the failed real acquisition result or relax the production acceptance boundary.

### Source change

Commit: 1bbd1af0abc3741478299dc1f5446e3cccff3b59 on main.

File: windows-supervisor/WindowsWorkerTokenProvider.cs, blob SHA 061bcdff8ea2340dfd4826939486880fd2bb6f0b.

VerifyWorkerGroupPolicy now separates the token entries into the following classes:

1. Worker identity SID.
2. Primary group: exact account-domain SID + RID 513.
3. Authorization groups: the original exact five-SID allowlist, unchanged.
4. Observed context groups: exact set S-1-2-0 (Local), S-1-2-1 (Console Logon), S-1-5-15 (This Organization) and S-1-5-64-10 (NTLM Authentication), each with exact 0x00000007 attributes.
5. Exactly one logon SID with prefix S-1-5-5- and exact 0xC0000007 attributes.
6. Exactly one Medium integrity SID S-1-16-8192 with exact 0x00000060 attributes, independently reconciled with TokenIntegrityLevel.

Unknown, missing, duplicate, or incorrectly attributed entries are rejected. The authorization allowlist, exact restricting SID set (Worker SID and BUILTIN\Users), privilege allowlist, LogonUser Batch mode and Medium-integrity requirement are unchanged. The context SIDs are not added to AllowedGroups and no DACL/ACE was added.

### Synthetic and M1 verification

The synthetic policy smoke now models the 12 observed Worker TokenGroups entries and rejects unknown/missing context SIDs, wrong attributes, duplicate/missing integrity SID, malformed/multiple logon SID, unexpected primary groups and Administrator membership.

Operator-supplied M1 results:

- Source sync: WORKER_TOKEN_SOURCE_SYNC=PASS.
- Release build: PASS, 0 warnings, 0 errors.
- Authorization groups, context groups, logon SID and integrity group: PASS.
- Exact restricting SID set, privilege allowlist and Medium integrity: PASS.
- Supervisor final state: Stopped.

A subsequent read-only DACL scan covered 278 objects in Data, Supervisor, Trust, Config and ReleaseSigning; it found zero ACEs for the four context SIDs and zero read errors. This is limited to those inspected objects and does not prove absence from all machine security descriptors or all possible access checks.

### Remaining unexplained evidence and acceptance boundary

S-1-5-15 remains unexplained given the independently observed WORKGROUP and dsregcmd /status results (AzureAdJoined=NO, EnterpriseJoined=NO, DomainJoined=NO, WorkplaceJoined=NO). Its explicit context classification is based on the observed Worker token and exact SID/attributes; it is not an authorization-group grant or an explanation of its provenance.

The earlier real Supervisor-context token-only attempt failed closed on S-1-2-1. The updated code has not yet been exercised against a newly acquired real Worker token. The current PASS covers compilation and synthetic policy smoke only. No Worker process was launched, Node was not started, no READY/control/publication relay was tested, and no capture ran. No account, credential, user-right, ACL, service configuration or restricting SID change occurred. Supervisor remains Stopped.

Next controlled boundary: obtain separate explicit approval for one real Worker token-only acquisition/validation using this updated source; close the token, do not create a Worker process, and return the service to Stopped. Any Worker process/Node launch, broker lifecycle test and live capture require separate authorization. P1-A2 remains OPEN — NOT PASS — PRODUCTION BLOCKED.
<!-- P1-A2-M1-REAL-WORKER-TOKEN-ONLY-PASS-2026-12-28 -->
## 9.11 M1 real Worker token-only acquisition and restricted-token validation — PASS — 2026-12-28

This section supersedes the prior real-acquisition failure statement in §9.9 and the pending real-token test in §9.10 as the latest execution result. Historical evidence is retained.

### Exact source under test

- main commit: 1bbd1af0abc3741478299dc1f5446e3cccff3b59.
- WindowsWorkerTokenProvider.cs blob SHA: 061bcdff8ea2340dfd4826939486880fd2bb6f0b.

### Operator-supplied M1 runtime evidence

- Primary group: S-1-5-21-3186558592-541748550-4220945294-513.
- Token SessionId 0; AuthenticationId 0x00000000006B7959.
- TokenGroups count 12. The four context SIDs remain S-1-2-0, S-1-2-1, S-1-5-15 and S-1-5-64-10, all observed with 0x00000007. Logon SID S-1-5-5-0-7043416 has 0xC0000007. Medium integrity S-1-16-8192 has 0x00000060. Primary group and the five existing authorization groups retain 0x00000007.
- WORKER_CREDENTIAL_DPAPI_READ=PASS.
- WORKER_LOGON_BATCH=PASS.
- WORKER_TOKEN_GROUP_POLICY=PASS.
- WORKER_TOKEN_RESTRICTED_SID_POLICY=PASS.
- WORKER_TOKEN_PRIVILEGE_POLICY=PASS.
- WORKER_TOKEN_INTEGRITY_POLICY=PASS.
- WORKER_TOKEN_HANDLE_CLOSED=PASS.
- WORKER_TOKEN_ONLY_PROBE=PASS; REAL_WORKER_TOKEN_ONLY_PROBE=PASS.
- SUPERVISOR_FINAL_STATE=Stopped.

### Gate interpretation

The real token-only path calls AcquireRestrictedPrimaryToken(): it reads the DPAPI credential, authenticates the local Worker using LOGON32_LOGON_BATCH, validates TokenUser/TokenPrimaryGroup/TokenGroups, creates a restricted primary token with exactly the Worker SID and BUILTIN\Users as restricting SIDs, applies Medium integrity, and verifies the restricted token's SID, privilege and integrity policy. The probe disposes the resulting token handle before reporting PASS. This closes the real token acquisition and restricted-token validation gate on M1.

The one-shot probe path exits before deployment trust loading, Job/session initialization, named-pipe setup, worker launch and READY relay. The service then reports Stopped. The Start-Service error is consistent with that intentional diagnostic exit and must not be interpreted as a failed token probe when the diagnostic markers above are present.

### Unchanged security contract and remaining gates

The five-SID authorization allowlist, exact Worker SID + BUILTIN\Users restricting SID set, privilege allowlist, Batch logon mode, Medium integrity requirement and all ACL/credential/service configuration remain unchanged. No Worker process or Node process was created. No pipe relay, READY, graceful STOP or lottery/XOSOMB capture was tested. S-1-5-15 provenance remains unexplained; classification of its observed SID/attributes does not claim to explain its origin or grant it application authorization.

Next: obtain separate approval before Worker process launch and broker lifecycle acceptance. Obtain a distinct approval before any live capture. Supervisor final state is Stopped. P1-A2 real token-only gate is PASS; overall P1-A2 remains OPEN — NOT FULL PRODUCTION ACCEPTANCE — PRODUCTION BLOCKED.

## 9.12 M1 suspended Worker token-query denial and broker authentication correction — 2026-12-28

### Runtime evidence

The latest M1 read-only audit reports:

- MysticOSSupervisor: Stopped, Manual, service account NT SERVICE\\MysticOSSupervisor, PID 0, service exit code 5.
- The configured service binary path does not resolve to an existing file (SERVICE_BINARY_EXISTS=False); no binary version or hash could be read.
- NODE_PROCESS_COUNT=0.
- The retained startup diagnostic from 2026-12-28 records stage=worker-launch and Win32 error 5 at WindowsWorkerTokenProvider.VerifyProcessToken, line 707: Could not inspect the suspended worker process token.
- No new Worker process, Node process, READY frame or capture was produced by this audit.

The earlier attempt created the Worker suspended, assigned it to the Job Object, then failed closed during token inspection. Its cleanup left no Worker/Node process. The service remains Stopped. The query that selected processes with ParentProcessId 0 also returned the Windows System Idle/System pseudo-processes; those are not evidence of Supervisor child processes.

### API/security analysis

CreateProcessWithTokenW documents that the new process runs in the security context of the supplied primary token and that the returned process/thread handles receive full access. OpenProcessToken separately checks the requested access against the DACL of the token object. Therefore error 5 at OpenProcessToken(..., TOKEN_QUERY, ...) is consistent with a token-object DACL denial on the newly created process token. M1 did not read that token object's security descriptor, so this is an evidence-supported explanation, not a proven DACL diagnosis.

References:
- https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createprocesswithtokenw
- https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-openprocesstoken
- https://learn.microsoft.com/en-us/windows/desktop/SecAuthZ/access-rights-for-access-token-objects

### Source correction on main

The native broker source now:

1. Revalidates the already-held Worker primary-token handle directly (TokenType must be Primary; Worker SID/primary group/authorization and context groups; exact restricting SIDs; privileges; Medium integrity) after Job assignment and before ResumeThread. It no longer tries to acquire a second TOKEN_QUERY handle through OpenProcessToken on the suspended process.
2. Relies on the documented CreateProcessWithTokenW token-to-process security-context contract, then binds each named-pipe client to the retained admitted process handle using exact PID and process creation time.
3. Reads the first bounded WorkerCommand READY frame or object-publication request before calling RunAsClient, so the impersonation context is tied to a message actually received from that client. The WorkerCommand READY frame is passed to the relay for the existing strict manifest/schema/process-ID validation.
4. Keeps the Worker SID check, process-incarnation check, Job assignment-before-resume, exact group/restricting-SID/privilege/integrity policy and fail-closed rejection behavior unchanged.

No process-token DACL, filesystem ACL, pipe DACL, account, logon right, SID allowlist, credential or service configuration was changed.

### Verification and acceptance boundary

This source change requires M1 native Release compilation and targeted smoke execution. The new switch --windows-worker-command-initial-frame-smoke exercises bounded READY-frame parsing, truncation, trailing-data and size-limit rejection without starting a service or Worker process.

Next: synchronize main, perform the native Release build and run only the non-launch WorkerCommand frame smoke plus the already-relevant synthetic token-policy/control-protocol smokes. Do not launch a Worker or Node process, start/restart the Supervisor, or run live capture without separate explicit authorization. P1-A2 remains OPEN — NOT FULL PRODUCTION ACCEPTANCE — PRODUCTION BLOCKED.


## 10. P1-A2 host-local signing provider contract — approved design

The separately approved provider design is specified in [P1_A2_SIGNING_PROVIDER_CONTRACT.md](./P1_A2_SIGNING_PROVIDER_CONTRACT.md). Its decisions are binding for P1-A2 implementation:

- Host-local, independent M1/M2 Ed25519 keypairs; no cross-host private-key movement or fallback.
- Unencrypted PKCS#8 PEM at rest, protected by a restrictive host-specific NTFS DACL. The broker receives read-only access; only explicitly approved administrative principals may receive additional access.
- The broker imports the private key for one signing operation only. It does not cache or return private-key material.
- Bouncy Castle Ed25519 2.7.0 is the selected implementation baseline, matching the Supervisor verifier. P5 signer APIs and envelopes remain separate.
- The broker owns the P1-A2 v2 signing context, host key ID, and output envelope; callers cannot select a key, path, host, or arbitrary signing context.

This is design approval only. The exact key-file path leaf, per-host owner/DACL, M1/M2 broker and client identity qualification, P1-A2 pipe schema, and manifest-input authorization boundary remain unresolved implementation prerequisites. No key generation/provisioning, custody-directory creation, ACL mutation, service installation/start, production signing, or deployment activation is authorized.



### 10.1 P1-A2 signing broker protocol and authorization boundary — approved

The P1-A2-only signing request/response protocol is approved and specified in [P1_A2_SIGNING_PROVIDER_CONTRACT.md](./P1_A2_SIGNING_PROVIDER_CONTRACT.md), §9.

- Dedicated endpoint: `MysticOS.P1A2.SigningBroker.v1`. The existing P5 endpoint `MysticOS.ReleaseSignerBroker.v1`, P5 operation and M1 machine-SID guard are not changed or reused.
- Caller: authenticated host-local `NT SERVICE\\MysticOSSupervisor` SID. Broker authentication occurs before request parsing and before private-key access.
- Request: exact-schema v1 JSON containing `schemaVersion`, UUID `requestId`, fixed operation `sign-p1-a2-deployment-manifest-v2`, and canonical Base64 of the exact deployment-manifest v2 bytes. Decoded manifest maximum is 1 MiB.
- Broker computes SHA-256 over those exact bytes, strictly parses/validates manifest v2 and its fixed readiness tuple, selects its immutable host profile/key internally, and signs the fixed P1-A2 v2 context. Caller cannot supply host/key/path/keyring/digest/context/algorithm or arbitrary message.
- Success returns the fixed v2 Ed25519 detached-attestation envelope with the matching request ID, immutable host key ID, broker-computed manifest digest and canonical Base64 64-byte signature. Failures return a bounded stable error code without sensitive exception details.
- **Approved authorization boundary:** the authenticated Supervisor is authorized to request signing of any deployment-manifest v2 payload that passes broker schema/readiness validation. The broker does not independently verify the referenced artifact files or their hashes before signing. The Supervisor deployment pipeline remains responsible for artifact existence, reparse-point and SHA-256 checks before launch. A valid signature alone is not artifact-integrity-at-launch evidence.
- M1 client SID/host binding remains an acceptance prerequisite. M2 remains unqualified until its broker identity, caller SID and host binding are separately evidenced. M1 and M2 keypairs/keyrings remain independent with no cross-host fallback.

This approval closes the protocol and manifest-input authorization design decision only. It does not authorize implementation, key generation/provisioning, custody directory or ACL changes, broker service installation/start, production signing, or deployment activation. P1-A2 remains OPEN / PRODUCTION BLOCKED.

### 10.2 P1-A2 named-pipe transport framing — approved

The P1-A2 endpoint `MysticOS.P1A2.SigningBroker.v1` uses the approved bounded framing contract in [P1_A2_SIGNING_PROVIDER_CONTRACT.md](./P1_A2_SIGNING_PROVIDER_CONTRACT.md), §10:

- Strict UTF-8 without BOM.
- Four-byte unsigned little-endian payload-length prefix.
- Request JSON payload maximum 2 MiB; response JSON payload maximum 16 KiB. Limits exclude the four-byte header and include the complete JSON envelope.
- Exactly one JSON object per frame. Reject invalid UTF-8, BOM, malformed or out-of-schema JSON, duplicate fields, zero/oversized lengths, truncated frames and trailing bytes.
- One request and one response per connection, then close. No multi-request connection, pipelining or concatenated frames.
- Enforce length bounds before allocation; use checked length arithmetic and bounded reads.
- Failure responses remain bounded and expose only stable non-sensitive error codes; no stack traces, exception messages, custody paths or provider internals.

The framing is P1-A2-specific and does not alter the existing P5 pipe protocol. This approval is design-only and does not authorize implementation, key provisioning, ACL mutation, service installation/start, production signing or deployment activation.

## 10.3 M2 config-bound object-root source/build smoke — 2026-12-30

### Source identity and recovery

The M2 checkout contained two nested source-tree candidates. The project and source files used for qualification were the tracked paths under `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/`, relative to the Git repository root. The shorter `tools/...` candidate did not contain `WindowsProductionConfig.cs` and is not the qualified project path.

The operator restored the missing tracked source into the qualified tree and verified the local clean-filtered blob against `HEAD`:

- `WindowsProductionConfig.cs`: `f59392a356f768099cabd9aff3d8e2abbb7be24d` — exact match.
- `Program.cs`: `2409132a914ec1260dc71e51311c8a52185a101e` — previously verified against `HEAD`.
- Project: `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/MysticOS.WindowsSupervisor.csproj`.

### Operator-reported M2 execution result

On 2026-12-30, the operator reported the Release build and both executable smoke invocations completed successfully using the qualified project path:

- `dotnet build ... -c Release --no-incremental --nologo -v quiet`: exit 0; 0 warnings; 0 errors.
- DLL invocation `dotnet MysticOS.WindowsSupervisor.dll --windows-production-config-object-root-smoke`: exit 0.
- Apphost invocation `MysticOS.WindowsSupervisor.exe --windows-production-config-object-root-smoke`: exit 0.
- Both invocations emitted PASS for object-root resolution, SHA-256 config binding, hash-mismatch rejection and traversal rejection.

The smoke uses a synthetic temporary configuration and temporary directory. It verifies the resolver's source/build/runtime behavior; it does **not** read or validate the deployed M2 production config, qualify the actual `T:\\MysticOS\\Data\\LotteryEvidenceCapture` tree, or establish storage durability, ACL correctness, Worker token policy, service/broker operation or end-to-end signing.

### Qualification disposition

The M2 config-bound object-root **source/build/synthetic-smoke gate is PASS**. No production directory, ACL, account, credential, service, key or deployment state was changed by this qualification. The broader P1-A2 state remains **OPEN / NOT FULL PRODUCTION ACCEPTANCE / PRODUCTION BLOCKED** pending the independent runtime, storage, identity, broker and deployment gates. This result must not be generalized into M1 acceptance.


## 10.4 M2 Windows Home custody redesign — DPAPI CurrentUser — 2026-12-30

The operator selected the Windows Home-compatible custody redesign and explicitly confirmed that the existing virtual service identity `NT SERVICE\\MysticOSP1A2SigningBroker` remains the DPAPI `CurrentUser` principal.

The M2-only amendment is specified in [P1_A2_SIGNING_PROVIDER_CONTRACT.md](./P1_A2_SIGNING_PROVIDER_CONTRACT.md), §11:

- Preserve Ed25519, Bouncy Castle 2.7.0, the M2 key ID, keyring v1, signed-manifest v2 envelope and P1-A2 broker protocol.
- Replace M2 unencrypted PKCS#8 PEM at rest with a DPAPI CurrentUser-protected PKCS#8 payload. Never use DPAPI LocalMachine.
- Store only the protected ciphertext at `T:\\MysticOS-KeyCustody\\Private\\m2-deployment-ed25519.dpapi`; keep the public keyring at the source-bound C: Trust path.
- Keep M1's existing PEM custody profile unchanged. No cross-host key movement or fallback.
- The DPAPI identity is the broker virtual service identity, but profile persistence and DPAPI availability under that identity are unqualified and must pass isolated non-production tests before any production key provisioning.
- DPAPI CurrentUser is identity/profile-bound, not process-exclusive; same-identity code can potentially unprotect. This is not HSM-equivalent and does not protect against full host-administrator or broker-identity compromise.

The former M2 ceremony's BitLocker prerequisite and plaintext PEM output are superseded. The old ceremony must not be executed. No production profile, directory, key, DPAPI blob, ACL, service, or trust artifact has been created or changed by this design decision. Implementation and provisioning remain separately gated; P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## 10.5 M2 isolated DPAPI qualification — temporary service start blocked; qualification DACL prepared — 2026-12-30

### First temporary-service attempt

The operator-authorized non-production harness was built successfully and the SCM accepted creation of a temporary service named `MysticOSP1A2SigningBroker` with service account `NT SERVICE\\MysticOSP1A2SigningBroker`. The service executable was under the user's profile TEMP tree:

`C:\\Users\\PC\\AppData\\Local\\Temp\\P1A2-DpapiQualification-9b8ec9d8e6294da5bc4667735a04d7f4\\bin\\Release\\net8.0\\MysticOS.P1A2.DpapiQualification.exe`

SCM then returned Win32 error 5 (Access is denied) on service start (Event 7000). Event 7045 recorded the service registration and configured virtual service account. The temporary service was cleaned up; a subsequent read-only service query reported that the service was not installed. DPAPI Protect/Unprotect was **not reached**.

The follow-up read-only investigation confirmed the exact service SID as `S-1-5-80-2719026870-3788600288-1021925581-2228726692-3149409368`. The inspected TEMP path ACLs did not grant that SID an explicit ACE. Logon auditing was configured for Success and Failure, but the selected event query found no Security 4625 event. AppLocker/Code Integrity event logs were unavailable or empty in that diagnostic. These observations do not establish the unique cause of error 5; in particular, the absence of a queried 4625 event does not prove that service logon or process creation was successful or unsupported.

### Approved isolated qualification directory and observed DACL

After the original TEMP parent `C:\\ProgramData\\MysticOS` was found not to exist, the operator separately approved using the existing `C:\\ProgramData` parent and creating only this non-production directory:

`C:\\ProgramData\\P1A2-DpapiQualification`

The operator reported that the directory was created and its DACL read back as follows:

- Owner: `BUILTIN\\Administrators`.
- DACL protected: `True`; exactly three explicit, non-inherited Allow ACEs.
- `NT AUTHORITY\\SYSTEM`: FullControl.
- `BUILTIN\\Administrators`: FullControl.
- `NT SERVICE\\MysticOSP1A2SigningBroker` (the exact service SID above): Modify + Synchronize.

The .NET verification script initially emitted `DACL_ACE_VERIFICATION_FAILED` for the broker entry because it compared the returned rights enum for exact equality with `Modify`. The readback returned `Modify, Synchronize` (the normal effective rights representation for this ACE); `icacls` independently displayed `NT SERVICE\\MysticOSP1A2SigningBroker:(OI)(CI)(M)`. The subsequent readback therefore verifies the intended broker Modify ACE; no second ACL mutation was needed.

### Current qualification disposition

The isolated qualification directory DACL readback is **PASS**. The temporary service has **not yet been retried** from this directory, and no DPAPI Protect/Unprotect, profile persistence, cross-identity isolation, reboot persistence, or Ed25519 synthetic-signature test has been demonstrated. The first TEMP-path failure remains unexplained rather than resolved.

This activity changed only the separately approved non-production qualification directory. It did not authorize or modify production trust/key/custody paths, production ACLs, production keys or DPAPI blobs, service account/logon rights, production broker installation, named-pipe IPC, or live signing/capture. Preserve the existing qualification directory until its cleanup is explicitly performed and verified. P1-A2 remains **OPEN / NOT PASS / PRODUCTION BLOCKED**.
