# P1-A2 synthetic DPAPI / Ed25519 qualification

This is an isolated, one-shot Windows service harness for the approved M2 non-production qualification directory. It is not the production signing broker and must not be installed as a production service.

## Scope

- Runs only as `NT SERVICE\MysticOSP1A2SigningBroker`.
- Uses DPAPI `CryptProtectData` / `CryptUnprotectData` without `CRYPTPROTECT_LOCAL_MACHINE`; this exercises the CurrentUser profile context.
- Generates a fresh synthetic Ed25519 keypair in memory, serializes PKCS#8 transiently, and persists only DPAPI ciphertext.
- Reads and unprotects that ciphertext under the same virtual service identity.
- Signs a synthetic deployment-manifest v2 message and verifies it with the existing `WindowsEd25519SignatureVerifier` implementation.
- Confirms tampered-manifest rejection.
- Preserves only synthetic ciphertext and public verification evidence in the supplied qualification subdirectory. The private PKCS#8 bytes and seed are not written to disk.

The project links the existing `WindowsDeploymentManifest.cs` and `WindowsEd25519SignatureVerifier.cs` source files directly. It does not modify or reference the production Supervisor runtime, worker credential store, P5 signer, or production broker endpoint.

## Safety boundary

Use only a unique child directory of `C:\ProgramData\P1A2-DpapiQualification`. The harness rejects paths outside that root and rejects a reparse-point test directory. The temporary SCM service name and virtual account are both `MysticOSP1A2SigningBroker`, as separately authorized for qualification.

Do not place production keys, production keyrings, production attestations, or real deployment manifests in this directory. Do not reuse this harness to provision production custody. The qualification result does not prove Supervisor/Worker identity isolation, ciphertext DACL isolation, named-pipe authentication, profile-loss behavior, or production broker acceptance.

F3 (DPAPI master-key failure) and F4 (service-profile loss/recreation) remain deferred. Preserve the existing reboot qualification artifact.

## Result evidence

The harness also supports a second one-shot SCM start using `--service-verify-existing <qualification-directory>`. This mode does not generate or overwrite evidence. It reads the exact existing `synthetic-signing-key.dpapi`, compares its SHA-256 with the first run record, unprotects it under the same service identity/profile, compares the derived public key to the preserved synthetic keyring, reproduces the original deterministic Ed25519 signature, verifies it with the existing verifier, and checks tamper rejection. Its separate result file is `qualification.restart.result.txt`. This mode is intended to qualify same-profile persistence across service stop/start; it does not test machine reboot unless the second service start occurs after a separately confirmed reboot.

After a separately confirmed machine reboot, use `--service-verify-reboot <qualification-directory>`. It runs the same read-only verification against the existing ciphertext and writes to the distinct `qualification.reboot.result.txt`, preserving both the initial and service-restart result files. Do not use `--service` again for this test because that mode creates a fresh synthetic key and ciphertext.

The service writes `qualification.result.txt` in the supplied directory and preserves:

- `synthetic-signing-key.dpapi`
- `synthetic-keyring.json`
- `synthetic-manifest.json`
- `synthetic-attestation.json`
- synthetic placeholder artifact files used by manifest verification

The result file records the service identity check, CurrentUser Protect/Unprotect, public-key binding, manifest verification, and tamper rejection markers. A service start or build success alone is not a qualification PASS; every required marker must be present and the result must end with `P1A2_SYNTHETIC_DPAPI_ED25519_QUALIFICATION=PASS`.


## Temporary Supervisor / Worker identity-boundary qualification

The harness includes two additional qualification-only paths:

- The service-access-probe supervisor mode runs as the temporary SCM service MysticOSSupervisor under NT SERVICE\MysticOSSupervisor. It requires a loaded CurrentUser profile, verifies that DPAPI CurrentUser Unprotect of the hash-pinned synthetic ciphertext fails with NTE_BAD_KEY_STATE, and verifies that the protected ciphertext file cannot be opened.
- The service-access-probe broker mode runs under the existing qualification broker identity NT SERVICE\MysticOSP1A2SigningBroker. It verifies CurrentUser Unprotect succeeds and that the broker can read the protected ciphertext file with the expected SHA-256.
- Before either identity-boundary service probe, run `P1A2.SigningQualification.exe --prepare-identity-results <qualification-directory>` from an elevated Administrators process. This creates a new `Results-v2` tree; it does not modify the original `Results` directory or any prior evidence. The command is strict and idempotent: an existing directory is accepted only when its complete owner/DACL matches the approved descriptor; an unexpected object or descriptor fails closed.
- `Results-v2` has a protected DACL for SYSTEM and Administrators FullControl plus Traverse-only ACEs for the Broker and Supervisor service SIDs. The `Broker` and `Supervisor` child directories each have a protected DACL for SYSTEM and Administrators FullControl plus Traverse + CreateFiles (`0x22`) for only the matching service SID. No ListDirectory, DeleteChild, write/ACL administration, Worker, Users, or cross-service ACE is present.
- The Broker probe result path is exactly `Results-v2\\Broker\\broker.result.txt`; the Supervisor path is exactly `Results-v2\\Supervisor\\supervisor.result.txt`. The service creates its result file atomically with a Win32 `CreateFileW` security descriptor. The file owner is the matching service SID. Its protected DACL grants SYSTEM and Administrators FullControl and the matching service only FILE_GENERIC_WRITE (`0x00120116`), not ReadData. An Owner Rights (`OW`) ACE replaces the owner's implicit READ_CONTROL/WRITE_DAC grant with the explicitly listed Write mask. FILE_GENERIC_WRITE includes READ_CONTROL but excludes WRITE_DAC, so the service owner cannot change the DACL. The other service and Worker have no file ACE. The service opens the new file for write only, flushes the result, then reports SCM stop status.
- After **both** temporary services report STOPPED, and before deleting their temporary SCM registrations, run `P1A2.SigningQualification.exe --seal-identity-results <qualification-directory>` from an elevated Administrators process. The command checks both SCM states, the exact Results-v2 directory descriptors, and each file's expected pre-seal or already-sealed descriptor before changing either file. It sets each result file owner to BUILTIN\\Administrators and its protected DACL to exactly SYSTEM + Administrators FullControl, removing both service identities. It then hashes both sealed files and writes `Results-v2\\sealed-results.sha256` with the same SYSTEM/Administrators-only protected policy. Re-running the seal command is supported after a partial seal; unexpected descriptors fail closed.
- The preparation/seal commands are qualification-only. They do not change the protected `Private` directory, the original `Results` directory, production custody ACLs, or any production service. Preserve the original inaccessible result files; do not repair, overwrite, or delete them. A sealed result file may contain PASS or FAIL markers; the seal PASS proves only DACL sealing and evidence hashing, not that the service qualification itself passed.
- The worker-access-probe mode runs as the temporary local standard account MysticLotteryWorker. The operator wrapper starts it with a loaded user profile using credential-based process creation; it verifies the same DPAPI and NTFS denials and confirms the token is a member of Users but not Administrators.

The DPAPI probe receives the existing synthetic ciphertext as Base64 and independently checks its fixed SHA-256 before calling DPAPI. This keeps filesystem denial from masking the DPAPI result. The NTFS probe separately opens a protected copy of the exact same ciphertext. The original synthetic-signing-key.dpapi is not moved, rewritten, or replaced.

The protected copy is placed under a unique child of C:\ProgramData\P1A2-DpapiQualification. Its protected DACL grants SYSTEM and Administrators FullControl and the qualification broker Read only; no Supervisor or Worker ACE is added. The harness reports service probe success through a zero SCM exit code and Worker probe success through process exit code zero.

The Worker process uses a profile-loaded interactive credential token. This test does not assign SeBatchLogonRight and does not qualify the planned production batch-logon token or its complete privilege set. It proves only the tested identity's CurrentUser DPAPI and filesystem boundary. The operator wrapper must stop/delete the temporary Supervisor service, remove the temporary Worker account, and remove only profiles proven to have been created by this run. Preserve the existing broker profile and all signing/reboot evidence in §§14–16.

These modes are qualification-only. They do not create production identities, production ciphertext, production ACLs, a production broker, a named pipe, or authorize signing.

## 2027-01-01 M2 Results-v2 runtime qualification

The approved qualification-only result-evidence ACL workflow was executed successfully on M2 after the Release build passed with 0 warnings and 0 errors.

- The existing 400-byte qualification ciphertext at Private\synthetic-signing-key.dpapi was reused without modification. SHA-256: 416CA0C070FEDA6D79460CB7B34B3D933CCCFAB7D265CBC0DDE9B121336B4692.
- Results-v2, Results-v2\Broker, and Results-v2\Supervisor were created with the explicit protected descriptors described above. The preparation command and operator DACL audit both passed.
- Broker and Supervisor each ran as their exact NT SERVICE identity. Each service returned to STOPPED with zero WIN32 and service-specific exit codes and wrote all six role-specific identity-boundary PASS markers.
- After both services stopped, the seal command set both result-file owners to BUILTIN\Administrators, protected their DACLs to SYSTEM + Administrators FullControl only, and generated sealed-results.sha256. An independent operator check confirmed both file hashes against the manifest and confirmed owner, protected DACL, and exactly two ACEs.
- Broker result SHA-256: CCD84CDE93A315A7235B2678409F9D7E1BACB3FAE0A9F28E813FFFA5DA969477.
- Supervisor result SHA-256: 521D9B23E3F6722BCAFC1339724FD8C80C8647D8C0CC3032E7FE33E9F01B0C49.
- Both temporary SCM registrations were deleted after seal. The existing Broker and Supervisor service profiles were preserved. The original Results directory, Results-v2, result files, hash manifest, ciphertext, and protected Private directory were retained unchanged by cleanup.

The execution did not run a separate live read-denial attempt under the opposite service or Worker identity. Their exclusion is evidenced by the role-specific protected directory/file DACLs, not by an impersonated negative-read runtime test. This qualification does not authorize or establish production ACLs, key provisioning, production broker installation, named-pipe operation, production signing, or deployment activation. Overall P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.



## 2027-01-01 sealed Results-v2 identity negative-read qualification

After the Results-v2 result files were sealed and their SHA-256 manifest and protected file DACLs were independently verified, three separate identity-boundary read probes were completed:

- Broker identity could not read the sealed Supervisor result; the probe reported `P1A2_BROKER_SEALED_EVIDENCE_NEGATIVE_READ=PASS`.
- Supervisor identity could not read the sealed Broker result; the probe reported `P1A2_SUPERVISOR_SEALED_EVIDENCE_NEGATIVE_READ=PASS`.
- A temporary local standard-user `MysticLotteryWorker` process could read neither sealed result. Its SID was `S-1-5-21-3057113196-2164262938-3280137893-1029`; BUILTIN\\Users membership was confirmed and Administrators membership was absent. The process was launched with a loaded user profile and reported:
  - `P1A2_WORKER_BROKER_EVIDENCE_READ_DENIAL=PASS`
  - `P1A2_WORKER_SUPERVISOR_EVIDENCE_READ_DENIAL=PASS`
  - `P1A2_WORKER_SEALED_EVIDENCE_NEGATIVE_READ=PASS`

The Worker wrapper reported `WORKER_TEMP_ACCOUNT_CLEANUP=PASS` and `P1A2_WORKER_PROBE_AND_CLEANUP=PASS`. The temporary account was removed. No sealed file, hash manifest, owner, DACL, Broker/Supervisor profile, or production ACL was modified by these probes.

The Worker read-denial run used a credential-based interactive process token. It is separate from the Task Scheduler Password / Logon Type 4 Batch Logon qualification described earlier in this document. It does not qualify the production Worker token, assign `SeBatchLogonRight`, or establish the complete production privilege set.

These results qualify only the exact temporary identities and sealed evidence tested. They do not authorize production identity provisioning, ACL changes, broker installation, named-pipe operation, signing, or deployment activation. Overall P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.
