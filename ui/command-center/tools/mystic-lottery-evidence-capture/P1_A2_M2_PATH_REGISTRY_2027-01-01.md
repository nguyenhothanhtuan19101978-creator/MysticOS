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
| Supervisor credential directory | `C:\\ProgramData\\MysticOS\\Supervisor` | **SOURCE-DERIVED; M2 EXISTENCE UNVERIFIED**. |
| Worker DPAPI credential ciphertext | `C:\\ProgramData\\MysticOS\\Supervisor\\worker-credential.dpapi` | **SOURCE-BOUND by `WindowsWorkerCredentialStore.cs`; M2 EXISTENCE/ACL UNVERIFIED**. ReadPasswordBytes validates its directory, reparse status, protected DACL, owner and exact ACEs before DPAPI Unprotect. |
| Supervisor startup diagnostic log | `C:\\ProgramData\\MysticOS\\Supervisor\\startup-diagnostics.log` | **SOURCE-DERIVED from `WindowsSupervisorServiceHost.cs`; M2 existence unverified**. |
| Deployment Trust directory | `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust` | **SOURCE-BOUND by `WindowsDeploymentTrustLoader.cs`; M2 existence and ACL unverified**. |
| Deployment manifest | `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust\\deployment-manifest.json` | **SOURCE-BOUND; M2 existence/hash/signature unverified**. |
| Deployment attestation | `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust\\deployment-attestation.json` | **SOURCE-BOUND; M2 existence/hash/signature unverified**. |
| Deployment keyring | `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust\\ed25519-keyring.json` | **SOURCE-BOUND; M2 existence/hash/signature unverified**. |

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
