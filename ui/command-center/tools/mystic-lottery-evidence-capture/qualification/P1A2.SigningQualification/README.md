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
