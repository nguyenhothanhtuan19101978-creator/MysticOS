# P1-A2 M2 — USER32 Stage 2 probe republish checkpoint

**Execution date:** 2027-01-01  
**Machine:** M2 (operator-designated; the machine hostname was not captured in the supplied output).  
**Operator environment evidence:** profile path `C:\Users\PC`; repository workspace `T:\MysticOS`.  
**Status:** PROBE PUBLISH PASS; DACL/MIC METADATA NOT CAPTURED; USER32 RUNTIME NOT RUN; P1-A2 OPEN / NOT PASS / PRODUCTION BLOCKED.

## Source synchronization

The operator ran a fast-forward-only synchronization from `origin/main` before publishing:

- Previous local HEAD: `f7365b226`.
- Synchronized `origin/main`: `318bb0bf586ec4f0a3d01db906a9a3b5634d1db8`.
- Fast-forward completed successfully.
- No branch switch, merge commit, or source modification is recorded by this operation.

The standalone probe project is:

`ui/command-center/tools/mystic-lottery-evidence-capture/windows-user32-init-probe/WindowsUser32InitProbe.csproj`

Its project configuration targets `net8.0-windows`, `win-x64` publication is used, and the project is a framework-dependent single-file apphost (`SelfContained=false`, `PublishSingleFile=true`, `UseAppHost=true`).

## M2 publish result

Operator-supplied PowerShell output:

```text
P1A2_SOURCE_MAIN_COMMIT=318bb0bf586ec4f0a3d01db906a9a3b5634d1db8
STAGE2_PROBE_PATH=C:\Users\PC\AppData\Local\Temp\MysticOS-Stage2-ReadOnlyMetadata-6ed050ec28fe4e7a90ff45b1f5aaa418\WindowsUser32InitProbe.exe
STAGE2_PROBE_SHA256=640E24A5AB66FEE7E2EA8FFABA362D9D2470473CA32EF78383E715AA41096684
P1A2_STAGE2_PROBE_PUBLISH=PASS
USER32_RUNTIME=NOT_RUN; CHILD_CREATED=NO
```

The SHA-256 is the digest reported by `Get-FileHash -Algorithm SHA256` after publication. It is the expected digest for the next read-only metadata capture, subject to rechecking that the TEMP artifact still exists and still hashes to this value immediately before use.

## Prior missing-artifact condition

The earlier metadata script referenced the M1-specific TEMP path:

`C:\Users\Admin\AppData\Local\Temp\MysticOS-Stage2-Build-a4e6c72\probe\publish\WindowsUser32InitProbe.exe`

That artifact was absent on this M2 run and the script stopped with `STAGE2_PROBE_ARTIFACT_MISSING`. The operator then synchronized `main` and published a fresh M2-local probe to the path recorded above. The earlier failure was an unavailable TEMP artifact, not a DACL or MIC result.

## Service inventory

The preceding read-only service check on this machine reported:

- `P1A2_STAGE2_SERVICE=NOT_INSTALLED`
- `P1A2_STAGE2_SERVICE_CHECK=PASS;READ_ONLY_METADATA_CONTINUES`

No Supervisor service installation or start is required for the next filesystem-only DACL/MIC metadata capture. The absence of the service is not evidence for or against Worker access.

## Strict evidence boundary

This checkpoint proves only that the standalone probe was successfully published on the operator-designated M2 environment and that a SHA-256 value was recorded.

It does **not** prove:

- the Worker token can traverse the TEMP directory chain or read/execute the probe;
- the probe's DACL grants, denies, or effective access for the restricted Worker token;
- any Mandatory Integrity Control (MIC) label or policy result;
- the process can initialize USER32 or obtain the intended Window Station/Desktop;
- Stage 2 runtime success, because the probe was not invoked and no child process was created;
- M1 and M2 have identical filesystem, service, user-right, or token state.

No service was installed or started, no child process was created, no USER32 runtime was invoked, and no ACL, owner, account, group membership, privilege assignment, credential, trust material, or production deployment state was changed by the publish operation.

## Next bounded gate

1. Recheck the exact M2 TEMP artifact path and SHA-256 immediately before inspection.
2. Capture the filesystem DACL and Mandatory Label metadata for the probe and every parent directory using read-only operations. If reading SACL requires `SeSecurityPrivilege`, inspect whether that privilege is already assigned/enabled and restore its original token state after any temporary enablement.
3. Separately evaluate effective access with the actual restricted Worker token using the existing source-controlled `AccessCheck` preflight; do not infer Worker access from SDDL alone.
4. Keep Stage 2 runtime separately gated. Do not invoke `--windows-userobject-stage2-user32-probe`, start the Supervisor, or resume a child without separate explicit approval.

**Disposition:** M2 probe publish PASS only. DACL/MIC and Worker effective-access checks are pending. USER32 runtime NOT RUN. Overall P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## M2 absolute path registry — required before resuming

The durable M2 path inventory is maintained in [P1_A2_M2_PATH_REGISTRY_2027-01-01.md](./P1_A2_M2_PATH_REGISTRY_2027-01-01.md). Read it before preparing any further PowerShell command. It records the current repository root `T:\MysticOS`, command-center and probe project paths, the exact temporary USER32 probe path and SHA-256, M2 profile/TEMP roots, retained qualification evidence paths, approved-but-unprovisioned production Trust/custody paths, historical paths that must not be reused, and the M1/M2 path boundary.

Do not ask the operator to recall a path already recorded there. Recheck ephemeral TEMP artifacts by existence and hash before use. Unknown paths must be discovered read-only and recorded before proposing a write. The registry explicitly marks the M2 Data Root as not yet established; do not reuse M1's `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Data` as an M2 path.

## M2 Stage 2 DACL/MIC metadata capture — 2027-01-01

**Operator-supplied result:** P1A2_STAGE2_DACL_MIC_METADATA=PASS; P1A2_STAGE2_PROBE_HASH_STABLE=PASS; SE_SECURITY_PRIVILEGE=NOT_MODIFIED. Eight path-chain objects were inspected, from the published probe through C:\\. The published probe retained SHA-256 640E24A5AB66FEE7E2EA8FFABA362D9D2470473CA32EF78383E715AA41096684.

### Material findings

- Probe file and publication directory owners: BUILTIN\\Administrators. Their DACLs grant Full Access to SYSTEM, Administrators and SID S-1-5-21-3057113196-2164262938-3280137893-1001.
- TEMP, Local, AppData and profile path descriptors likewise show SYSTEM, Administrators and that same interactive SID; the profile directory owner is SYSTEM, while the other listed parent directories are owned by BUSADMIN\\PC.
- The M2 handoff maps SID ending -1001 to interactive identity BUSADMIN\\PC. It is not the temporary Worker SID ending -1029 used by the earlier identity-boundary qualification. The observed Full Access entries therefore do not qualify Worker access.
- C:\\Users includes BUILTIN\\Users read/traverse-related ACEs. The root C:\\ has mandatory label S:P(ML;OINPIO;NW;;;HI) (High / No-Write-Up).
- Blank MIC= fields on the other seven objects mean no label was returned for those individual objects by this capture; they do not establish a successful Worker integrity/access check.

### Exact execution boundary

    WORKER_TOKEN_ACCESSCHECK=NOT_RUN
    USER32_RUNTIME=NOT_RUN
    CHILD_CREATED=NO
    P1A2_STAGE2_DACL_MIC_METADATA=PASS
    P1A2_STAGE2_PROBE_HASH_STABLE=PASS
    SE_SECURITY_PRIVILEGE=NOT_MODIFIED

No ACL, owner, account, privilege, credential, service, or production artifact was changed. No service was installed/started and no child was created.

### Next bounded gate

The existing source-controlled RunWorkerTokenAccessProbe() is reached through the Supervisor service startup diagnostic dispatch; it is not exposed as a direct CLI-only mode in Program.cs. It verifies deployment trust and acquires the restricted Worker primary token before AccessCheck. M2 Supervisor is recorded as NOT_INSTALLED, and the Worker credential / Trust artifacts / diagnostic directory have not been established as present on M2.

Next action is read-only existence/state discovery only for the source-bound M2 paths in the Path Registry §6.1: Worker local account, worker-credential.dpapi, Trust manifest/attestation/keyring, Supervisor diagnostic directory, and SCM service state. Do not provision missing items, install/start the service, alter ACLs, or run USER32. Only after those prerequisites are evidenced should a narrowly scoped Worker-token AccessCheck path be selected and separately authorized.

**Disposition:** metadata PASS; Worker effective AccessCheck pending; USER32 runtime NOT RUN; child NOT CREATED; P1-A2 OPEN / NOT PASS / PRODUCTION BLOCKED.
## M2 Worker-token prerequisite discovery — 2027-01-01

Operator-supplied read-only inventory:

    WORKER_ACCOUNT=ABSENT
    C:\ProgramData\MysticOS\Supervisor=ABSENT
    worker-credential.dpapi=ABSENT
    C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust=ABSENT
    deployment-manifest.json=ABSENT
    deployment-attestation.json=ABSENT
    ed25519-keyring.json=ABSENT
    SERVICE=NOT_INSTALLED
    WORKER_TOKEN_ACCESSCHECK=NOT_RUN
    USER32_RUNTIME=NOT_RUN
    CHILD_CREATED=NO

All checked source-bound paths are absent. Since the parent Supervisor and Trust directories are absent, their child files are necessarily absent at those exact locations; the inventory does not prove that no similarly named artifacts exist elsewhere. No Worker account/token, deployment trust chain, or Supervisor service is currently provisioned on M2 at the expected locations.

No account, directory, credential, Trust artifact, service, ACL, or process was created or modified by this inventory. This is a deployment-prerequisite block, not a failed AccessCheck.

**Next action:** inspect the repository's source-controlled deployment/bootstrap contract and key-custody dependencies only; derive a minimal ordered provisioning plan for explicit approval. Do not provision or install anything yet.

**Disposition:** Worker AccessCheck BLOCKED by missing prerequisites; USER32 NOT RUN; no child created; P1-A2 OPEN / NOT PASS / PRODUCTION BLOCKED.
## Source-only review of M2 Worker deployment prerequisites — 2027-01-01

Current `main` source review confirms the Worker DPAPI migration switch is `--windows-worker-credential-migrate-lsa-to-dpapi`. It requires elevated local Administrator context, an already-existing Supervisor credential directory with the exact protected DACL, and the pre-existing LSA Secret `L$MysticOSLotteryCaptureWorkerCredential`; it refuses to overwrite an existing DPAPI credential and does not create the Worker account or parent directory. The secret is protected with DPAPI LocalMachine and only ciphertext is written. M2 presence of that LSA Secret has not been checked.

The deployment Trust loader separately requires the deployment manifest, detached Ed25519 attestation and public keyring, verifies strict schema/artifact hashes/signature, reparse-point absence and exact protected DACL policy. Supervisor ServiceMain runs this trust verification before Worker-token acquisition and before SERVICE_RUNNING. The Worker AccessCheck remains service-startup diagnostic dispatch, not a direct CLI mode.

M2's current inventory lacks the Worker account, credential directory/file, Trust directory/artifacts and installed Supervisor. No M2 production key, signed manifest, attestation, keyring or deployment signing ceremony is evidenced. The approved M2 DPAPI CurrentUser key-custody path remains design-only and is separate from the Worker credential's DPAPI LocalMachine storage.

**Next:** prepare an ordered M2 provisioning plan with explicit independent approval gates for Worker identity/logon policy, protected Worker credential storage and migration (only if the M2 LSA secret exists), host-specific deployment signing/key custody and Trust artifacts, exact Trust ACL creation/readback, and Supervisor deployment. Do not provision, migrate, sign, install/start or launch anything during this source review. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.