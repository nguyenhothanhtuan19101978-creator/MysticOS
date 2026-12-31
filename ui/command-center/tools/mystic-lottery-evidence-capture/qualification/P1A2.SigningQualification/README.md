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
- Both service modes require a result-file path under a pre-created Results subdirectory of the unique qualification directory. The directory ACL must explicitly allow the tested service identity to create result files, while remaining separate from the protected Private directory. Each probe writes PASS markers or exception type, HRESULT, and message to a create-new result file and flushes it to disk before reporting service stop status.
- The worker-access-probe mode runs as the temporary local standard account MysticLotteryWorker. The operator wrapper starts it with a loaded user profile using credential-based process creation; it verifies the same DPAPI and NTFS denials and confirms the token is a member of Users but not Administrators.

The DPAPI probe receives the existing synthetic ciphertext as Base64 and independently checks its fixed SHA-256 before calling DPAPI. This keeps filesystem denial from masking the DPAPI result. The NTFS probe separately opens a protected copy of the exact same ciphertext. The original synthetic-signing-key.dpapi is not moved, rewritten, or replaced.

The protected copy is placed under a unique child of C:\ProgramData\P1A2-DpapiQualification. Its protected DACL grants SYSTEM and Administrators FullControl and the qualification broker Read only; no Supervisor or Worker ACE is added. The harness reports service probe success through a zero SCM exit code and Worker probe success through process exit code zero.

The Worker process uses a profile-loaded interactive credential token. This test does not assign SeBatchLogonRight and does not qualify the planned production batch-logon token or its complete privilege set. It proves only the tested identity's CurrentUser DPAPI and filesystem boundary. The operator wrapper must stop/delete the temporary Supervisor service, remove the temporary Worker account, and remove only profiles proven to have been created by this run. Preserve the existing broker profile and all signing/reboot evidence in §§14–16.

These modes are qualification-only. They do not create production identities, production ciphertext, production ACLs, a production broker, a named pipe, or authorize signing.
