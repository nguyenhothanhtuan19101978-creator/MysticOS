# P1-A2 M2 — Path Registry

**Updated:** 2027-01-01  
**Machine scope:** M2 only.  
**Purpose:** durable index of P1-A2 source, qualification, evidence, TEMP, and approved-design paths so subsequent work does not depend on operator recall.  
**Evidence rule:** this is a registry of paths currently evidenced in repository records or operator output, not a complete filesystem inventory. Every entry is classified by evidence state. A path marked as design-only must never be treated as proof that its directory or file exists.

## 1. Current M2 workspace and source paths

| Item | Full path | State / source |
|---|---|---|
| Current P1-A2 repository root | `T:\MysticOS` | **OBSERVED in the 2027-01-01 publish command** (`$repo`). Do not substitute an older M2 workspace without verifying the active checkout. |
| Current command-center root | `T:\MysticOS\ui\command-center` | **DERIVED from the observed repository root** and confirmed project path below. |
| Standalone USER32 probe project directory | `T:\MysticOS\ui\command-center\tools\mystic-lottery-evidence-capture\windows-user32-init-probe` | **SOURCE-VERIFIED on main**. |
| USER32 probe project file | `T:\MysticOS\ui\command-center\tools\mystic-lottery-evidence-capture\windows-user32-init-probe\WindowsUser32InitProbe.csproj` | **SOURCE-VERIFIED on main**. |
| P1A2 signing qualification project directory | `T:\MysticOS\ui\command-center\tools\mystic-lottery-evidence-capture\qualification\P1A2.SigningQualification` | **OBSERVED in prior M2 qualification command/path evidence**. |
| P1-A2 account-rights read probe project | `T:\MysticOS\ui\command-center\tools\mystic-lottery-evidence-capture\qualification\P1A2.AccountRightsReadProbe` | **SOURCE-VERIFIED on main; read-only LSA SID rights inspection; build/run evidence pending on M2**. |
| P1A2 signing qualification Release executable | `T:\MysticOS\ui\command-center\tools\mystic-lottery-evidence-capture\qualification\P1A2.SigningQualification\bin\Release\net8.0-windows\P1A2.SigningQualification.exe` | **OBSERVED as the executable used by the M2 identity-boundary qualification wrapper**. Recheck file/hash before reuse. |
| Windows Supervisor source directory | `T:\MysticOS\ui\command-center\tools\mystic-lottery-evidence-capture\windows-supervisor` | **SOURCE-VERIFIED on main**. This is source, not an installed service image. |

The 2027-01-01 synchronization used fast-forward-only `origin/main` and ended at `318bb0bf586ec4f0a3d01db906a9a3b5634d1db8` before probe publication.

## 2. M2 user profile and temporary publication artifact

| Item | Full path | State / source |
|---|---|---|
| Interactive profile root | `C:\Users\PC` | **OBSERVED** in the M2 publish artifact path and earlier M2 profile mapping. |
| LocalAppData | `C:\Users\PC\AppData\Local` | **PROFILE-DERIVED** from the observed profile root; confirm existence before use. |
| User TEMP directory | `C:\Users\PC\AppData\Local\Temp` | **OBSERVED** as the parent of the current publish artifact. |
| Current USER32 probe publish directory | `C:\Users\PC\AppData\Local\Temp\MysticOS-Stage2-ReadOnlyMetadata-6ed050ec28fe4e7a90ff45b1f5aaa418` | **OBSERVED in 2027-01-01 operator output**. Temporary; may disappear. |
| Current USER32 probe executable | `C:\Users\PC\AppData\Local\Temp\MysticOS-Stage2-ReadOnlyMetadata-6ed050ec28fe4e7a90ff45b1f5aaa418\WindowsUser32InitProbe.exe` | **PUBLISH PASS; artifact existence/hash must be rechecked immediately before inspection**. |
| Published USER32 probe SHA-256 | `640E24A5AB66FEE7E2EA8FFABA362D9D2470473CA32EF78383E715AA41096684` | **OPERATOR-REPORTED** by `Get-FileHash -Algorithm SHA256` after successful publish. |

The prior M1 TEMP path `C:\Users\Admin\AppData\Local\Temp\MysticOS-Stage2-Build-a4e6c72\probe\publish\WindowsUser32InitProbe.exe` is **NOT an M2 path** and was absent when the M2 metadata script first ran. Never reuse it on M2.

## 3. M2 non-production qualification and retained evidence

| Item | Full path | State / source |
|---|---|---|
| Qualification root | `C:\ProgramData\P1A2-DpapiQualification` | **OPERATOR-APPROVED / CREATED**; parent `C:\ProgramData` pre-existed. |
| Synthetic signing integration directory | `C:\ProgramData\P1A2-DpapiQualification\SigningIntegration-8da978f28b9f4d90aa29cc960e74a090` | **RETAINED QUALIFICATION PATH** recorded in §§14–16 of the provider contract. |
| Synthetic signing ciphertext | `C:\ProgramData\P1A2-DpapiQualification\SigningIntegration-8da978f28b9f4d90aa29cc960e74a090\synthetic-signing-key.dpapi` | **RETAINED QUALIFICATION EVIDENCE**; not a production key/ciphertext. |
| Identity-boundary qualification directory | `C:\ProgramData\P1A2-DpapiQualification\IdentityBoundary-e7ca1334eab24b55b58340d3a90f3977` | **CREATED / RETAINED QUALIFICATION PATH**. |
| Identity-boundary synthetic private copy | `C:\ProgramData\P1A2-DpapiQualification\IdentityBoundary-e7ca1334eab24b55b58340d3a90f3977\Private\synthetic-signing-key.dpapi` | **RETAINED QUALIFICATION EVIDENCE**; do not replace or repurpose. |
| Original identity-boundary Results directory | `C:\ProgramData\P1A2-DpapiQualification\IdentityBoundary-e7ca1334eab24b55b58340d3a90f3977\Results` | **RETAINED**. Includes Worker Batch Logon evidence and the six-file SHA-256 manifest. |
| Results-v2 root | `C:\ProgramData\P1A2-DpapiQualification\IdentityBoundary-e7ca1334eab24b55b58340d3a90f3977\Results-v2` | **CREATED / SEALED / RETAINED** by the 2027-01-01 M2 qualification. |
| Broker sealed result | `C:\ProgramData\P1A2-DpapiQualification\IdentityBoundary-e7ca1334eab24b55b58340d3a90f3977\Results-v2\Broker\broker.result.txt` | **SEALED / HASH-VERIFIED / RETAINED**. |
| Supervisor sealed result | `C:\ProgramData\P1A2-DpapiQualification\IdentityBoundary-e7ca1334eab24b55b58340d3a90f3977\Results-v2\Supervisor\supervisor.result.txt` | **SEALED / HASH-VERIFIED / RETAINED**. |
| Results-v2 hash manifest | `C:\ProgramData\P1A2-DpapiQualification\IdentityBoundary-e7ca1334eab24b55b58340d3a90f3977\Results-v2\sealed-results.sha256` | **RETAINED**; externally compared against both sealed file hashes. |

Preserve both `Results` and `Results-v2`. Do not repair, overwrite, delete, loosen ACLs, or use the old `Results` files as substitutes for sealed Results-v2 evidence. The temporary Worker account and temporary Broker/Supervisor SCM registrations used by the recorded probes were cleaned up; they are not persistent deployment paths.

## 4. M2 production path decisions — approved design, not provisioned

| Item | Approved/source-bound path | State |
|---|---|---|
| Production custody root | `T:\MysticOS-KeyCustody` | **APPROVED DESIGN / DEV-LOCAL PATH**. Existence and current descriptor must be independently rechecked; approval is not evidence of provisioning. |
| Production private directory | `T:\MysticOS-KeyCustody\Private` | **APPROVED DESIGN** under contract §§18.2–18.4. Do not create or modify as part of the current Stage 2 investigation. |
| M2 production DPAPI ciphertext | `T:\MysticOS-KeyCustody\Private\m2-deployment-ed25519.dpapi` | **IMMUTABLE APPROVED PATH; PRODUCTION ARTIFACT NOT PROVISIONED by the recorded qualification**. |
| Source-bound public Trust keyring | `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust\ed25519-keyring.json` | **SOURCE-BOUND PATH** in contract §11.1. Production Trust artifact/directory existence is not established by this checkpoint; do not assume present. |

The old M2 bootstrap procedure that described plaintext PKCS#8 PEM and BitLocker is superseded. Do not use its former PEM leaf `m2-deployment-ed25519.pk8.pem` or infer the old procedure is active. The approved M2 design is DPAPI CurrentUser ciphertext at the exact path above.

## 5. Paths not to conflate with M2

| Path | Classification |
|---|---|
| `T:\MysticOs Máy 2\ui\command-center` | **HISTORICAL M2 workspace path** recorded for the 2026-12-28 XSMB scheduled task. It is not the current P1-A2 repository root reported in the 2027-01-01 publish command (`T:\MysticOS`). Do not silently substitute one for the other. |
| `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Data` | **M1 Data Root confirmation in the historical handoff**, not confirmed as M2's official Data Root. Do not apply it to M2 without separate M2 evidence. |
| `F:\MysticOS-D-Backup\MysticOS-Máy 1\ui\command-center\tools\mystic-lottery-evidence-capture\windows-supervisor\bin\Release\net8.0-windows\MysticOS.WindowsSupervisor.exe` | **M1 installed service image path**. Not an M2 path. |
| M2 installed `MysticOSSupervisor` image | **NO PATH RECORDED**: the M2 read-only SCM inventory reported the service as NOT_INSTALLED. Do not infer or copy M1's image path. |

## 6.1 Source-fixed Supervisor prerequisites — existence unverified on M2

The following absolute paths are bound by the current Windows Supervisor source. Their source location is known; **their current M2 filesystem existence, content, ACL and owner are not established by the 2027-01-01 publish run**.

| Item | Source-fixed path | State |
|---|---|---|
| Supervisor credential directory | `C:\ProgramData\MysticOS\Supervisor` | **SOURCE-DERIVED; M2 EXISTENCE UNVERIFIED**. |
| Worker DPAPI credential ciphertext | `C:\ProgramData\MysticOS\Supervisor\worker-credential.dpapi` | **SOURCE-BOUND by `WindowsWorkerCredentialStore.cs`; M2 EXISTENCE/ACL UNVERIFIED**. ReadPasswordBytes validates its directory, reparse status, protected DACL, owner and exact ACEs before DPAPI Unprotect. |
| Supervisor startup diagnostic log | `C:\ProgramData\MysticOS\Supervisor\startup-diagnostics.log` | **SOURCE-DERIVED from `WindowsSupervisorServiceHost.cs`; M2 existence unverified**. |
| Deployment Trust directory | `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust` | **SOURCE-BOUND by `WindowsDeploymentTrustLoader.cs`; M2 existence and ACL unverified**. |
| Deployment manifest | `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust\deployment-manifest.json` | **SOURCE-BOUND; M2 existence/hash/signature unverified**. |
| Deployment attestation | `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust\deployment-attestation.json` | **SOURCE-BOUND; M2 existence/hash/signature unverified**. |
| Deployment keyring | `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust\ed25519-keyring.json` | **SOURCE-BOUND; M2 existence/hash/signature unverified**. |

### Why these paths matter to the next access-check gate

- `WindowsWorkerTokenProvider.AcquireRestrictedPrimaryToken()` resolves the local `MysticLotteryWorker` SID, reads `worker-credential.dpapi`, calls `LogonUserW(LOGON32_LOGON_BATCH)`, creates the restricted primary token and verifies its groups/privileges/integrity.
- `WindowsWorkerTokenProvider.RunWorkerTokenAccessProbe()` first verifies deployment trust, then acquires that restricted Worker token and performs DACL AccessCheck plus Mandatory Label reporting for the manifest's Node, bundle, working-directory and config paths.
- On current source, that broad Worker-token access probe is reached through a one-shot event in `WindowsSupervisorServiceHost` service startup; `Program.cs` does not expose it as a direct CLI mode.
- The direct Stage 2 CLI performs the DACL preflight, but then proceeds into the child launch/resume path. It must not be used as a substitute for a preflight-only invocation.
- The M2 inventory previously reported `MysticOSSupervisor` NOT_INSTALLED, and the qualification-only Worker accounts were cleaned up. Do not assume the Worker account, credential ciphertext, Trust artifacts or diagnostic directory currently exist. Discover their presence read-only before any proposal to provision or execute a token-based check.

## 6. Operating rules for future M2 work

1. Read this registry before preparing PowerShell commands. Reuse the recorded absolute paths; do not ask the operator to recall paths already listed here.
2. Recheck temporary artifacts (especially under `AppData\Local\Temp`) for existence and SHA-256 immediately before use.
3. Keep **OBSERVED**, **RETAINED**, **APPROVED DESIGN**, **HISTORICAL**, and **UNCONFIRMED** states distinct. A design path is not an existing directory; a historical path is not the current checkout.
4. If a required path is not recorded or its status is uncertain, run a read-only discovery against the current M2 machine and record the result before proposing any write.
5. Never infer M2 paths or ACLs from M1, never relocate/rename existing qualification evidence, and never create production Trust/custody/Data Root directories or change ACLs under the guise of path discovery.
6. Stage 2 USER32 runtime remains separately gated. The current M2 probe publish is not evidence of Worker DACL/MIC access or runtime success.

**Current M2 Stage 2 disposition:** source sync and probe publish PASS; current artifact path/hash recorded; DACL/MIC metadata and restricted Worker-token effective AccessCheck pending; USER32 runtime NOT RUN; child process NOT CREATED. Overall P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

## 7. M2 Stage 2 DACL/MIC metadata — 2027-01-01

**Operator evidence:** read-only metadata capture on the current published probe; P1A2_STAGE2_DACL_MIC_METADATA=PASS, P1A2_STAGE2_PROBE_HASH_STABLE=PASS, SE_SECURITY_PRIVILEGE=NOT_MODIFIED. Eight objects were inspected from the probe file through C:\\. The exact per-object SDDL and owner output is preserved in the operator transcript; material findings are recorded below.

| Object | Owner | DACL finding | MIC output |
|---|---|---|---|
| Published probe EXE | BUILTIN\\Administrators | Full access ACEs for SYSTEM, Administrators and interactive SID ending -1001 | No label returned |
| Probe publication directory | BUILTIN\\Administrators | Inheritable full access ACEs for the same three principals | No label returned |
| M2 TEMP, Local, AppData, profile directories | BUSADMIN\\PC, except profile owner SYSTEM | DACL output contains SYSTEM, Administrators and interactive SID ...-1001; no Worker SID ACE is present | No label returned |
| C:\\Users | SYSTEM | Includes BUILTIN\\Users read/traverse-related ACEs, alongside SYSTEM/Administrators and other platform ACEs | No label returned |
| C:\\ | NT SERVICE\\TrustedInstaller | Root DACL plus mandatory label S:P(ML;OINPIO;NW;;;HI) | High integrity / No-Write-Up |

The SID S-1-5-21-3057113196-2164262938-3280137893-1001 is the M2 interactive identity BUSADMIN\\PC, as recorded in the M2 handoff evidence. It is not the previously qualified temporary Worker SID ending -1029. Therefore the observed Full Access ACEs on the probe and TEMP chain are not evidence of Worker access. Do not conflate the interactive account SID with the production Worker SID.

A blank MIC= in an individual row means this capture did not return a mandatory-label ACE for that object; it is not a positive Worker integrity/access result. The root's High mandatory label is recorded as observed. Effective access must be evaluated using the actual restricted Worker token, including MIC separately from DACL.

### Updated bounded status

- Probe SHA-256 remained stable during metadata capture: 640E24A5AB66FEE7E2EA8FFABA362D9D2470473CA32EF78383E715AA41096684.
- SeSecurityPrivilege was not modified.
- WORKER_TOKEN_ACCESSCHECK=NOT_RUN; USER32_RUNTIME=NOT_RUN; CHILD_CREATED=NO.
- M2 MysticOSSupervisor remains NOT_INSTALLED per the latest recorded inventory. The existing source-controlled RunWorkerTokenAccessProbe() is dispatched through Supervisor service startup and first requires deployment-trust verification and restricted Worker-token acquisition. No direct CLI-only effective Worker AccessCheck mode is exposed by Program.cs.
- Before proposing any token probe, perform read-only discovery of the M2 Worker account, Worker DPAPI credential file, deployment Trust artifacts, diagnostic directory, and service state using the exact source-bound paths in §6.1. Do not create these artifacts, install/start the service, change ACLs, or invoke the Stage 2 runtime as part of discovery.

**Disposition:** DACL/MIC metadata PASS only. Worker effective access remains unqualified; USER32 runtime not run; no child created. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.
## 8. M2 Worker-token prerequisites inventory — 2027-01-01

Operator-supplied read-only discovery returned:

    WORKER_ACCOUNT=ABSENT
    C:\ProgramData\MysticOS\Supervisor=ABSENT
    C:\ProgramData\MysticOS\Supervisor\worker-credential.dpapi=ABSENT
    C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust=ABSENT
    deployment-manifest.json=ABSENT
    deployment-attestation.json=ABSENT
    ed25519-keyring.json=ABSENT
    MysticOSSupervisor service=NOT_INSTALLED
    WORKER_TOKEN_ACCESSCHECK=NOT_RUN
    USER32_RUNTIME=NOT_RUN
    CHILD_CREATED=NO

### Interpretation

M2 currently has no provisioned Worker local account, Supervisor diagnostic/credential directory, deployment Trust directory/artifacts, or installed Supervisor service at the checked source-bound paths. Because the parent Supervisor and Trust directories are absent, the credential and Trust child paths are also absent; this does not establish that no copies exist elsewhere on disk. No production Worker token can be acquired through the currently configured source path, and the service-dispatched Worker AccessCheck cannot be run in this state.

### Boundary and next action

This is a deployment-prerequisite inventory result, not an identity-boundary failure and not permission to provision. Do not create the Worker account, DPAPI credential, Trust files, directories, service, or ACLs as an exploratory step. The next engineering action is source-only review of the exact deployment/bootstrap provisioning contract and its trust/key-custody dependencies, then present the minimal ordered deployment plan for explicit approval before any M2 mutation.

**Disposition:** M2 Worker-token AccessCheck BLOCKED by absent deployment prerequisites; USER32 runtime NOT RUN; child NOT CREATED; P1-A2 OPEN / NOT PASS / PRODUCTION BLOCKED.
## 9. Source-only deployment prerequisite review — 2027-01-01

Reviewed current `main` source: `WindowsWorkerCredentialStore.cs` (blob `9c455c46771f68ae2a2cf49f693e66c506fb6629`), `WindowsDeploymentTrustLoader.cs`, `WindowsTrustAclPolicy.cs`, `WindowsWorkerTokenProvider.cs`, `WindowsSupervisorServiceHost.cs`, and `Program.cs`, plus the credential migration record and production composition/broker contract.

### Source-established sequence and constraints

1. Worker account `MysticLotteryWorker` must already exist as the dedicated local standard account; `WindowsWorkerTokenProvider` resolves its SID and uses `LogonUserW(LOGON32_LOGON_BATCH)`. The restricted primary token is then checked against the existing exact identity/group/restricting-SID/privilege/Medium-integrity policy.
2. The DPAPI credential migration is an explicit `Program.cs` command `--windows-worker-credential-migrate-lsa-to-dpapi`. It requires elevated local Administrator context, requires the `C:\ProgramData\MysticOS\Supervisor` directory to exist and already satisfy its protected DACL policy, and refuses to overwrite an existing credential file. It reads the pre-existing LSA Secret `L$MysticOSLotteryCaptureWorkerCredential`, protects it using DPAPI LocalMachine, writes ciphertext-only `worker-credential.dpapi`, validates the exact file ACL and DPAPI round-trip, and preserves the LSA Secret. It does not create the parent directory or create the Worker account.
3. The Worker credential directory/file ACL policy is exact and protected: owner SYSTEM or BUILTIN\\Administrators; no inheritance; exactly three explicit Allow ACEs for SYSTEM FullControl, Administrators FullControl, and the Supervisor service SID (directory FullControl with inheritance; file Read + Synchronize). The Worker receives no credential-file ACE.
4. Deployment trust is a separate prerequisite at `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust`. `WindowsDeploymentTrustLoader` requires the manifest, detached attestation and Ed25519 keyring; validates protected directory/file ACLs, reparse-point absence, bounded reads, strict manifest/schema and artifact hashes, and verifies the detached Ed25519 attestation. The approved Trust ACL permits exactly SYSTEM FullControl, Administrators FullControl and Supervisor service SID (directory Read & Execute; files Read), with protected DACL and no inherited/deny/extra ACEs.
5. `WindowsSupervisorServiceHost.ServiceMain()` verifies deployment trust before restricted Worker-token acquisition and before `SERVICE_RUNNING`. `RunWorkerTokenAccessProbe()` is service-startup diagnostic dispatch; it is not a direct CLI-only AccessCheck switch. The Stage 2 USER32 CLI is not a substitute because it continues into child creation/resume.

### M2-specific unresolved prerequisites

- The current M2 inventory proves the Worker account and the credential/Trust directories/files are absent at the source-bound locations, and Supervisor is not installed.
- Presence and accessibility of the source LSA Secret `L$MysticOSLotteryCaptureWorkerCredential` on M2 have **not** been checked. Do not invoke the migration command until that prerequisite is established and the exact directory/ACL creation plan is approved.
- No M2 deployment manifest, artifact digest set, signed attestation, keyring, or production trust-signing operation has been established. The approved M2 signing-key custody path remains design-approved but not provisioned; no production key is to be generated or moved as part of this diagnostic work.
- The M2 inventory does not authorize account creation, user-right assignment, directory creation, ACL application, credential migration, key generation, manifest signing, service installation/start, or runtime probes.

**Next engineering deliverable:** prepare a source-derived, ordered M2 provisioning plan with separate approval gates for (A) Worker account + batch-logon/user-right policy, (B) protected credential directory + DPAPI migration only if the M2 LSA secret is verified present, (C) host-specific deployment key custody and signed manifest/attestation/keyring, (D) exact Trust ACL creation/readback, and (E) Supervisor deployment/install. Do not collapse these into one script or execute any stage without explicit approval. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.
## 10. M2 deployment execution plan — first gate — 2027-01-01

Source review found no repository implementation that provisions `L$MysticOSLotteryCaptureWorkerCredential` (no `LsaSetSecret`/`LsaStorePrivateData` writer for this secret). `WindowsWorkerCredentialStore.MigrateExistingLsaSecretToDpapi()` is migration-only: it opens and reads an existing LSA secret, protects it with DPAPI LocalMachine, writes the protected file under a pre-existing validated directory, verifies ACL and round-trip, and preserves the LSA secret. It does not provision the LSA secret, Worker account, parent directory, or user rights.

### Ordered plan; no M2 mutation authorized by this plan

**Gate 0 — source/build and LSA secret existence probe (next):** build the current `windows-supervisor` project to a unique TEMP output directory, then run the existing `--windows-worker-lsa-secret-interop-probe` diagnostic. This probe opens/queries the existing LSA secret in process memory, emits status only, zeroes the retrieved value and does not log the password. It does not create or update an LSA secret. Treat only a clear success marker as PRESENT; missing/denied/interop failure is a hard stop. No credential value or password may be displayed or captured.

**Gate 1 — Worker identity and logon policy:** only after a separately approved credential bootstrap method exists, create the dedicated local standard account; record its SID; enforce Users-only ordinary membership; assign `SeBatchLogonRight`; explicitly deny interactive and remote-interactive logon; do not assign service logon or administrative membership; read back all groups and user rights. The account password must be supplied/stored through an approved secure mechanism, never command-line text, transcript, source, or log.

**Gate 2 — credential directory and DPAPI migration:** create `C:\ProgramData\MysticOS\Supervisor` with the exact source-required protected DACL (SYSTEM + Administrators + Supervisor service SID, FullControl, no inheritance, no Worker ACE); read back owner/DACL/reparse-point status; only if the existing LSA secret is proven present and the Worker identity/password pairing is valid, invoke the source migration command. Migration itself refuses overwrite and performs LocalMachine DPAPI round-trip verification. Preserve the LSA secret.

**Gate 3 — deployment signing and Trust artifacts:** use the separately approved M2 key-custody design and an authorized signing ceremony; do not reuse the synthetic qualification key. Produce host-specific deployment manifest, detached Ed25519 attestation, and public keyring from the exact published artifact hashes. Verify signature/schema/artifact hashes offline before publication.

**Gate 4 — Trust directory/ACL:** create the Trust directory and publish only verified Trust files; enforce protected DACLs exactly as `WindowsTrustAclPolicy` requires: directory owner SYSTEM or Administrators; SYSTEM FullControl, Administrators FullControl, Supervisor service SID ReadAndExecute; files use Supervisor Read; exactly three explicit Allow ACEs, no inheritance, no extra/deny ACEs, no reparse points. Read back and run `--windows-deployment-trust-verify` before service installation.

**Gate 5 — Supervisor deployment:** only after Gates 1–4 pass, deploy the signed Supervisor artifact, install/configure the service with the approved service identity/start policy, verify SCM configuration and service SID, then perform a separately approved service startup/Worker-token AccessCheck. USER32 Stage 2 remains a separate explicit approval because it resumes a child process.

**Immediate blocker:** M2 has no Worker account, credential directory/file, Trust artifacts or Supervisor service. The LSA secret's presence is unknown. The source has no LSA secret provisioning writer. Therefore Gate 0 is the only next action; all subsequent gates remain blocked pending evidence and explicit approval. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.
## 11. Gate 0 LSA Secret probe result — 2027-01-01

M2 operator evidence:

```text
dotnet build: succeeded; 0 Warning(s); 0 Error(s)
LSA_INTEROP_POLICY_OPEN_STATUS=0x00000000
LSA_INTEROP_SECRET_OPEN_STATUS=0xC0000034; HANDLE_NONZERO=False
GATE0_LSA_SECRET=BLOCKED; EXIT=1
```

`LsaOpenPolicy` succeeded. `LsaOpenSecret` returned `STATUS_OBJECT_NAME_NOT_FOUND` (`0xC0000034`) for `L$MysticOSLotteryCaptureWorkerCredential`; no secret handle was returned. Therefore the exact LSA secret required by `MigrateExistingLsaSecretToDpapi()` is absent on M2 at probe time. This is not an LSA policy-open permission failure.

**Gate 0 outcome: BLOCKED.** Do not run DPAPI migration. Do not create the LSA secret, Worker account, credential directory/file, Trust artifacts, ACLs or service as an inferred continuation. The source contains no approved secret-provisioning writer, so credential bootstrap requires a separately designed and explicitly approved mechanism. No child process was created and no runtime AccessCheck was performed. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

## 10. M2 Worker credential bootstrap decision — 2027-01-01

**Operator decision:** Option B — provision the Worker credential directly as DPAPI LocalMachine ciphertext; do not create an intermediate LSA Private Data secret.

### Approved source design boundary

- Add a dedicated, explicit bootstrap path that accepts the existing local account's password only through a secure interactive prompt; never accept it through command-line arguments, environment variables, plaintext files, source, logs or transcripts.
- The bootstrap must fail closed unless the existing `MysticLotteryWorker` local account can authenticate with `LOGON32_LOGON_BATCH`. The account must already exist; account creation, password assignment, group membership and user-right changes are separate operations and are not part of this credential-file writer.
- Reuse the existing DPAPI LocalMachine protection, exact credential file ACL validation, ciphertext-only publication, round-trip verification and buffer-zeroing rules.
- Require the source-bound `C:\ProgramData\MysticOS\Supervisor` directory to pre-exist and satisfy the exact protected directory DACL. Do not create or repair the directory or its ACL in the credential bootstrap.
- Refuse to overwrite an existing credential file. Remove a partially published file on failure; report cleanup failure explicitly without exposing secret material.
- Retain the existing LSA migration command only for compatibility with a host that has a separately evidenced LSA Secret; it is not the M2 bootstrap route.

### Explicit non-authorization

This decision authorizes source implementation and deterministic non-production tests only. It does not authorize M2 account creation, password changes, credential-file writes, directory/ACL changes, LSA writes, Trust provisioning, service installation/start, token runtime probes or child creation.

**M2 status:** Gate 0 remains BLOCKED for the obsolete LSA route; direct DPAPI bootstrap source implementation is the next engineering task. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## 8. Direct DPAPI Worker credential bootstrap — source implementation checkpoint

**Decision:** Option B confirmed on 2027-01-01. M2 uses direct DPAPI LocalMachine provisioning; no intermediate LSA Private Data secret is part of this bootstrap path.

**Source changes on main:**
- `windows-supervisor/WindowsWorkerCredentialStore.cs`: adds `BootstrapDpapiFromInteractivePrompt()`.
- `windows-supervisor/Program.cs`: adds command `--windows-worker-credential-bootstrap-dpapi`.

**Implemented behavior (source review; build/runtime not yet verified):**
1. Requires Windows and elevated local Administrator.
2. Requires the existing credential directory and validates its exact protected DACL; it does not create directories or change directory ACLs.
3. Refuses to overwrite an existing credential file.
4. Requires a real interactive console; reads the existing `MysticLotteryWorker` password using intercepted key input, without echoing or constructing a managed password string.
5. Resolves the existing local Worker account and validates the supplied password with `LogonUserW(LOGON32_LOGON_BATCH)`; closes the returned token without creating a child process.
6. Protects the UTF-16 password bytes with DPAPI LocalMachine, applies and validates the exact credential-file DACL, atomically publishes the ciphertext, then reads it back and constant-time compares the bytes.
7. Clears managed and unmanaged password buffers. It does not create the Worker account, set/change its SAM password, grant user rights, create the Supervisor service, or provision deployment Trust.

**M2 runtime state remains unchanged:** Worker account is still absent; credential directory/file and Supervisor service are not provisioned. Do not invoke the new command on M2 until the account and directory prerequisites have been separately approved and established. Do not invoke the old LSA migration command for the M2 bootstrap path.

**Verification pending:** Release build and source-level targeted review on M2. No production bootstrap/runtime test has been run. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

## 2027-01-01 — Direct DPAPI bootstrap Release build and source review

**M2 user-reported build evidence:** `dotnet build MysticOS.WindowsSupervisor.csproj -c Release` succeeded with 0 warnings and 0 errors (4.03 seconds). Markers: `P1A2_DIRECT_DPAPI_BOOTSTRAP_RELEASE_BUILD=PASS`; production bootstrap, Worker account creation, and service install/start were all NOT RUN.

**Targeted source review (GitHub main):**
- Bootstrap command dispatch is explicit and separate from the legacy LSA migration command.
- The helper requires Windows, elevated Administrator, existing exact-ACL credential directory, existing local `MysticLotteryWorker` identity, and a non-redirected interactive console.
- Password entry uses `Console.ReadKey(intercept: true)`; managed char/byte buffers and unmanaged password buffers are cleared. Password is not accepted through command-line arguments, environment variables, redirected stdin, or files.
- The supplied password is validated with `LogonUserW` using logon type 4 (Batch); the returned token is closed and no child process is created.
- DPAPI LocalMachine protect, exact credential file DACL, no-overwrite `File.Move`, readback, and constant-time round-trip comparison are present.
- Failure cleanup removes only the unique temporary file or the final path published by this invocation.
- The repository tree contains no dedicated C# test project for `windows-supervisor`; the successful Release build is not a runtime test and does not prove the Windows ACL/DPAPI/Batch Logon path.

**Remaining qualification:** no M2 bootstrap was run. Worker account, credential directory/file, and Supervisor service remain unprovisioned per the latest inventory. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED. Before any bootstrap, separately approve and establish the local Worker account, its password, and required Batch Logon right; then revalidate the pre-existing credential directory ACL. No service install/start or Trust provisioning is implied.
