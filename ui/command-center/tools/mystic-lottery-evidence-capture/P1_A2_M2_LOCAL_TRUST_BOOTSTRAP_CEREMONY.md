> **SUPERSEDED — DO NOT EXECUTE.** On 2026-12-30 the M2 custody design changed from BitLocker-protected plaintext PKCS#8 PEM to DPAPI CurrentUser-protected PKCS#8 under `NT SERVICE\\MysticOSP1A2SigningBroker`. The BitLocker precondition and PEM-writing procedure below are obsolete. See [P1_A2_SIGNING_PROVIDER_CONTRACT.md](./P1_A2_SIGNING_PROVIDER_CONTRACT.md), §11. A replacement non-production qualification and provisioning procedure has not yet been approved. No local provisioning is authorized by this notice.

# P1-A2 M2 local trust bootstrap ceremony

**Status:** Operator-authorized local bootstrap procedure; not independent trust-anchor qualification.  
**Host:** M2 only.  
**Scope:** Generate one M2-only Ed25519 keypair, create the public keyring v1 consumed by the Windows Supervisor verifier, and apply the source-compatible Trust ACL plus a separate private-key custody ACL.  
**Authorization basis:** Explicit operator approval in the 2026-12-30 conversation. This supersedes the earlier prohibition on local M2 key generation and local Trust/custody directory creation for this bounded operation only.

## 1. Security classification and limitation

This is a **local self-bootstrap / trust-on-first-use (TOFU)** ceremony. The private key, public keyring and fingerprint are generated on the same M2 host. Printing and recording the fingerprint on M2 proves only that the local files are internally consistent. It does not independently authenticate the public key, protect against an already-compromised local administrator, or prevent an administrator who can replace both the keyring and trust files from establishing a different trust root.

Do not describe this ceremony as out-of-band verification, independent publisher authentication, or production trust qualification. A later independent fingerprint confirmation can upgrade the trust-anchor provenance without regenerating the keypair, provided the key remains uncompromised.

## 2. Immutable M2 profile

| Item | Value |
|---|---|
| Host key ID | `mysticos-p1-a-2-deployment-ed25519-m2-2026-01` |
| Algorithm | Ed25519 |
| Private-key format | One unencrypted PKCS#8 PEM object, label `PRIVATE KEY` |
| Public-key format | Ed25519 SubjectPublicKeyInfo PEM, label `PUBLIC KEY` |
| Keyring schema | v1 |
| Trust directory | `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust` |
| Keyring file | `ed25519-keyring.json` |
| Private-key custody directory | `T:\\MysticOS-KeyCustody\\Private` |
| Private-key file | `m2-deployment-ed25519.pk8.pem` (under the custody directory) |
| Broker service | `MysticOSP1A2SigningBroker` |
| Supervisor service SID | `S-1-5-80-1981394911-4285399649-182206739-3858481678-1332187504` |

The private-key directory is deliberately separate from the public Trust directory. The Trust loader must never be able to read the private key. The private key is stored on T: only after BitLocker protection is active on that volume; NTFS ACLs alone do not protect a powered-off or physically accessed disk. The operator explicitly authorized enabling BitLocker on T: before local key generation. The recovery password must be escrowed securely outside M2 before provisioning proceeds.

The provider's immutable M2 profile must later be updated to use `T:\\MysticOS-KeyCustody\\Private\\m2-deployment-ed25519.pk8.pem`. Until that source integration exists, the key is provisioned but not usable by a production signing broker.

## 3. Keyring v1 schema

The keyring root contains exactly `schemaVersion` and `keys`. This bootstrap creates one active key entry containing exactly:

- `keyId`
- `algorithm` = `Ed25519`
- `publicKeyPem` = canonical SPKI PEM
- `status` = `active`
- `notBefore` = canonical UTC timestamp `yyyy-MM-ddTHH:mm:ss.fffZ`
- `notAfter` = `null`
- `verifyUntil` = `null`

No private-key material is written to the keyring. The fingerprint reported by the script is SHA-256 over the DER-encoded SPKI public key. Record the full 64-character lowercase hexadecimal fingerprint outside the machine if independent confirmation is later required; do not claim that an on-host display is independent confirmation.

## 4. ACL contract

### 4.1 Public Trust directory and files

The source verifier requires protected DACLs and exactly three explicit Allow ACEs, with no inheritance:

- SYSTEM: FullControl
- BUILTIN\Administrators: FullControl
- `NT SERVICE\MysticOSSupervisor` (exact source SID above): ReadAndExecute on the directory; Read on each trust file.

The owner must be SYSTEM or BUILTIN\Administrators. The script sets SYSTEM as owner. The directory ACEs must not have object/container inheritance flags. Each file receives its own protected DACL with the same three principals and file-level Read rights for the Supervisor SID.

The loader also requires the Trust directory chain to exist and contain no reparse points. This procedure refuses pre-existing target files/directories rather than silently replacing them.

### 4.2 Private-key custody

The private-key directory and file use a separate ACL:

- SYSTEM: FullControl
- BUILTIN\Administrators: FullControl
- `NT SERVICE\MysticOSP1A2SigningBroker`: ReadAndExecute on the directory; Read on the private-key file.

No Supervisor, Worker, Users, Everyone or Authenticated Users ACE is granted. This service SID is derived from the fixed broker service name. The broker service and its runtime identity still require separate implementation and runtime qualification.

## 5. Procedure and fail-closed conditions

1. Confirm the host is M2 and Node is the approved x64 Node 24 runtime.
2. Confirm T: BitLocker ProtectionStatus is On. Stop if BitLocker is unavailable or protection is not active. Before enabling protection, ensure a recovery-password protector exists and securely escrow its recovery password outside M2; do not store the only recovery copy on T:.
3. Refuse to overwrite any existing Trust directory, private-key directory, keyring or private-key file. Existing material must be investigated and handled through a separately approved rotation procedure.
4. Generate Ed25519 using Node's `crypto.generateKeyPairSync`, writing PKCS#8 private PEM and SPKI public PEM.
5. Create keyring v1 with the immutable M2 key ID.
6. Apply the exact protected DACLs above and verify owner, inheritance and ACEs.
7. Print the public-key fingerprint and verify the keyring contains only the public key.
8. Keep the private key out of logs, shell history, Git, deployment bundles, backups not covered by the same custody policy, and all Worker/Supervisor-readable directories.

Any failure stops the procedure. Do not delete partial output automatically; preserve it for inspection and use a separately approved recovery/rotation action.

## 6. Acceptance boundary

A successful local bootstrap establishes only:
- one M2-local Ed25519 keypair;
- a keyring JSON that conforms to the current verifier's schema;
- ACLs conforming to the current Trust loader policy and the stated private-key custody policy;
- a locally calculated SPKI fingerprint.

It does **not** establish:
- independent fingerprint authentication;
- a production M2 signing broker or authenticated broker IPC;
- provider integration with the exact private-key path;
- signed deployment manifest or detached attestation;
- artifact SHA-256 acceptance;
- M2 host/service binding or end-to-end signing verification;
- authorization for Worker launch or live capture.

P1-A2 remains **OPEN / NOT PASS / PRODUCTION BLOCKED** until those remaining gates are implemented and evidenced. No M1 key, private-key material, key ID, or trust configuration may be copied to M2.
