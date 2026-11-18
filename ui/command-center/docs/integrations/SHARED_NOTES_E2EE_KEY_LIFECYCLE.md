# MysticOS Ghi Chú Chung — E2EE Key Lifecycle and Threat Model

- Status: Phase 1 security design proposal; owner/security review required
- Date: 2026-11-18
- Branch: `main`
- Scope: cryptographic lifecycle for the synthetic-data Pilot and the future real-data release gate
- Related: [API and Data Contract](./SHARED_NOTES_API_CONTRACT.md), [Pilot Technical Specification](./SHARED_NOTES_PILOT_SPEC.md)

## 1. Security goals and non-goals

### Goals
- The Sync Hub must not receive workspace content keys or plaintext note title/content.
- Only an explicitly approved, non-revoked device holding a valid workspace key envelope can decrypt workspace note content.
- Notes remain locally readable/editable while offline on a device that already has the necessary local key.
- Pairing, revocation, key rotation and recovery are explicit, auditable state transitions.
- A lost response or retry must not cause a new encryption nonce to be reused with the same key.

### Non-goals / unavoidable limits
- E2EE does not hide all metadata. The Hub may still see workspace/device identifiers, note identifiers, ciphertext sizes, operation types, approximate timing and sync frequency unless a later design minimizes them.
- Revocation prevents future Hub access; it cannot erase plaintext or keys already copied to a device that was previously authorized.
- A compromised, unlocked endpoint can expose plaintext while the user is using it.
- If all device keys and the recovery material are lost, encrypted content is unrecoverable. There is no Hub-side plaintext master key or secret backdoor.
- This document is a design proposal, not a cryptographic audit or production approval.

## 2. Cryptographic building blocks

Initial proposed algorithms:
- Content encryption: AES-256-GCM.
- Per-device key agreement: ECDH P-256.
- Key derivation after ECDH: HKDF-SHA-256 with protocol-specific context and unique salt.
- Key-envelope encryption: AES-256-GCM using the derived wrapping key.
- Device request signatures: ECDSA P-256 / SHA-256 as defined in the API contract.
- Randomness: Web Crypto `crypto.getRandomValues`; never Math.random.

Signing and key-agreement keys MUST be separate. Algorithm identifiers and protocol versions are stored with every public key and envelope. Unsupported versions fail closed.

## 3. Workspace key hierarchy

Each workspace has:
- One active random 256-bit workspace data-encryption key (DEK) per key epoch.
- A monotonically increasing `keyEpoch` (starts at 1).
- A random unique 96-bit GCM nonce for each encryption under a given DEK.
- One DEK envelope for each approved device, encrypted to that device's ECDH public key.
- No recovery envelope or recovery secret is created in the approved policy. Workspace DEKs are recoverable only from an already authorized device that still holds the relevant key material.

The Hub stores ciphertext and envelopes only. It must never store the raw DEK or a plaintext recovery key.

The DEK is used only for note payload encryption. It is not used directly for request signing, ECDH, authentication or deriving unrelated keys.

## 4. Encrypting note payloads

For the real-data protocol, encrypt the complete sensitive note payload (title and content together) as a versioned UTF-8 JSON envelope. The Hub should not need plaintext title/content for search or indexing.

Illustrative stored shape:

```ts
interface EncryptedNotePayload {
  cryptoVersion: 1;
  algorithm: "A256GCM";
  keyEpoch: number;
  nonce: string;          // 12-byte base64url
  ciphertext: string;     // includes GCM authentication tag
  aadVersion: 1;
}
```

Authenticated additional data (AAD) is a canonical UTF-8 encoding of:
`MYSTICOS-SHARED-NOTES-CONTENT-V1|workspaceId|noteId|keyEpoch|schemaVersion`.

Rules:
- Generate a fresh 12-byte nonce for every encryption invocation.
- Never reuse a nonce with the same DEK. Do not derive the nonce from timestamps, note IDs or counters.
- Persist the resulting ciphertext, nonce, key epoch and operation ID in the Outbox before network transmission. Retries send the exact persisted bytes; they do not re-encrypt.
- A new user edit is a new encryption invocation with a new nonce and a new operation ID.
- Verify the GCM authentication tag before exposing plaintext to the editor. Authentication failure is a hard decryption error, not an empty note.
- Reject unknown crypto versions, invalid nonce sizes, unexpected key epochs and malformed ciphertext.
- Keep plaintext out of logs, analytics, error telemetry, crash reports, URLs and Hub request metadata.

Non-sensitive routing fields such as opaque note ID, workspace ID, operation ID, device ID, server version, tombstone state and ciphertext size may remain visible to support synchronization. The owner must explicitly accept this metadata leakage before real-data release.

## 5. Device enrollment and DEK envelope creation

### First device (initial administrator)
1. The owner device creates separate signing and ECDH key pairs using Web Crypto.
2. Private CryptoKeys are persisted in the device's local IndexedDB where browser structured-clone support is verified. Prefer non-extractable private keys.
3. The device generates a random 256-bit workspace DEK and sets key epoch 1.
4. It encrypts the DEK to itself through a self-envelope, so the same envelope format is used for every device.
5. It does not create a recovery envelope. The approved policy explicitly disables every recovery secret, recovery envelope and Hub escrow path.
6. The Hub receives only public keys, device metadata and encrypted envelopes.

### Add Machine 2 (second administrator)
1. The new device generates its own signing and ECDH key pairs locally.
2. It requests a short-lived, single-use pairing code. Pairing code alone grants no workspace access.
3. An already approved workspace administrator explicitly approves the pending device. After enrollment, both approved Pilot machines have equal administrator rights.
4. The new device's ECDH public key is authenticated as part of the approved device record.
5. The approving administrator device derives a wrapping key for the recipient using ECDH with its private ECDH key and the recipient's public key, then HKDF-SHA-256 with a fresh random salt and context containing protocol version, workspace ID, sender device ID, recipient device ID and key epoch.
6. The approving administrator encrypts the current DEK using AES-256-GCM with a fresh nonce and AAD binding the same context. The Hub stores the opaque envelope.
7. The new device downloads the envelope, derives the same wrapping key using its private ECDH key and the owner's public key, authenticates/decrypts it, and verifies the expected key epoch.
8. The device confirms successful envelope import without sending the DEK or plaintext note content to the Hub.

The pairing/approval channel must authenticate the owner and bind the exact public-key fingerprint being approved. UI must show a short fingerprint or equivalent device identity confirmation to reduce wrong-device pairing. The Hub must not be trusted to substitute a recipient public key silently.

## 6. Key envelope format

Illustrative envelope:

```ts
interface WorkspaceKeyEnvelope {
  envelopeVersion: 1;
  workspaceId: string;
  keyEpoch: number;
  senderDeviceId: string;
  recipientDeviceId: string;
  senderEcdhKeyId: string;
  recipientEcdhKeyId: string;
  kdf: "HKDF-SHA-256";
  wrappingAlgorithm: "A256GCM";
  salt: string;       // fresh random salt
  nonce: string;      // fresh 12-byte nonce
  wrappedDek: string; // ciphertext + authentication tag
  createdAt: string;  // audit only
}
```

The KDF info string is canonical and versioned:
`MYSTICOS-SHARED-NOTES-DEK-WRAP-V1|workspaceId|senderDeviceId|recipientDeviceId|keyEpoch`.

AAD binds the envelope version, workspace ID, sender/recipient device IDs, both ECDH key IDs, algorithms and key epoch. Canonical encoding and Web Crypto interoperability test vectors are mandatory before implementation.

## 7. Recovery policy — deliberately disabled

The owner explicitly chose **no Recovery Secret and no recovery envelope**.

Consequences:
- No recovery secret, recovery key derivation, recovery envelope or Hub-side key escrow is created.
- A new device can receive the workspace DEK only from an already authorized administrator device through the authenticated device-to-device envelope flow.
- If one of the two approved machines is lost or its browser profile/key store is destroyed, the surviving administrator can revoke the lost device, rotate the workspace key and enroll a replacement.
- If both approved machines are lost, destroyed, reset or lose their non-exportable key material before a replacement has been enrolled, the workspace DEK and encrypted notes are permanently unrecoverable.
- A backup of ciphertext without a surviving authorized key is not a recovery mechanism. Backups preserve encrypted bytes and sync state only.
- Do not add a hidden recovery key, support override, plaintext Hub escrow or undocumented recovery route.
- The UI must clearly disclose this irreversible consequence before a workspace is initialized and again before destructive device/profile removal.

Backup requirements under this no-recovery policy:
- Local export may contain encrypted note payloads, opaque key envelopes, schema/crypto versions and sync metadata.
- Backup files must not include plaintext DEKs or signing private keys.
- A backup can be restored only when an already authorized surviving device can supply the required workspace key envelope, or after an authorized administrator enrolls a replacement device.
- Test interrupted backup, corrupted backup, older schema and partial Outbox restoration.
- A backup must never be described as independently recoverable if it does not contain a usable authorized key path.

The absence of recovery materially increases the risk of permanent data loss. This is an accepted product decision, not a defect to be silently worked around.

## 8. Rotation, device loss and revocation

### Routine key rotation
1. Either currently approved administrator generates a new random DEK and increments `keyEpoch`.
2. It creates new envelopes for every currently approved device. No recovery envelope is created.
3. Every remaining approved device receives and verifies its new envelope. The initiating administrator must verify the surviving device set and the replacement enrollment state.
4. New note writes use the new key epoch.
5. Existing ciphertext remains readable through retained old keys until a controlled re-encryption/migration is complete.
6. After every approved device confirms receipt and the migration/backup policy is satisfied, mark the old epoch retired. Never delete the only key capable of decrypting retained ciphertext.

### Lost or compromised device
1. Revoke the device at the Hub immediately; deny new challenges and Push/Pull.
2. Mark its membership/key envelope revoked for future distribution.
3. Assume it may retain all plaintext and keys it previously downloaded.
4. Rotate the workspace DEK and distribute the new epoch only to remaining approved devices.
5. Re-encrypt **all active notes and all retained versions in scope** under the new epoch. This full re-encryption is mandatory after device loss under the owner-approved policy; it is not conditional on a later threat assessment. Retain old ciphertext/key material until the resumable migration, integrity checks and encrypted-backup verification are complete.
6. Review audit metadata for suspicious operations. Do not claim remote wipe.

A device that was offline during revocation may continue to read cached content locally. It must be denied on its next Hub contact. The UI should show a clear revoked/needs re-enrollment state.

## 9. Browser storage and endpoint risks

- Verify IndexedDB CryptoKey structured-clone persistence in the exact supported browser versions on Machine 1 and Machine 2.
- Use non-extractable private keys where possible; test backup, browser profile reset, browser upgrade and OS account migration behavior.
- Do not silently fall back to exporting private keys if persistence fails. Block enrollment and explain the limitation.
- Protect local profile access with OS account controls, disk encryption and screen locking; browser storage is not a substitute for OS security.
- Avoid plaintext local backups. Clear clipboard contents where feasible and warn before copy/export of plaintext.
- Consider XSS a critical compromise: an attacker controlling the application origin can read plaintext while the app is unlocked and may ask the browser to use available keys. Enforce CSP, dependency hygiene, output encoding and minimal third-party scripts before real data.
- A non-extractable CryptoKey is not protection against malicious same-origin JavaScript invoking decrypt operations.

## 10. Threat model

| Threat | Mitigation | Residual risk |
|---|---|---|
| Hub/database operator reads note contents | Client-side AES-GCM; Hub receives ciphertext only | Metadata remains visible |
| Network interception | HTTPS plus signed, challenge-bound requests | Compromised endpoint/certificate trust |
| Unauthorized device pairing | Single-use pairing code, administrator approval, key fingerprint confirmation | Social engineering of workspace administrator |
| Replay or request tampering | Challenge nonce, request binding, signature, operation idempotency | Client implementation defects |
| Lost device | Hub revocation, mandatory full DEK rotation and re-encryption | Previously downloaded plaintext, old keys and ciphertext cannot be erased |
| Loss of all authorized devices/key stores | Explicit no-recovery warning; no secret or escrow exists | Data is permanently unrecoverable |
| Malicious script/XSS | CSP, dependency review, output encoding, minimal script surface | Active same-origin compromise can access plaintext |
| Corrupted/tampered ciphertext | AES-GCM authentication and fail-closed handling | Availability loss; valid old ciphertext replay needs version checks |
| Hub deletes or withholds data | Local copies and encrypted backups | Hub can deny availability; E2EE does not prevent censorship/deletion |
| Device clock manipulation | Hub challenge expiry and server time checks | Availability and UX issues |

## 11. Release gates

### Synthetic-data Pilot
- Fabricated notes only; no personal, business, credential, identity or sensitive information.
- May validate sync mechanics without full E2EE only while isolated to synthetic fixtures.
- Label the environment and UI clearly as test/pilot.
- Never import real workbook, Knowledge, Founder Auth or Zalo data.

### Real-data enablement — all mandatory
- Independent security review of protocol, implementation and threat model.
- Web Crypto test vectors pass across both target machines/browser versions.
- Key persistence and surviving-device replacement/enrollment tested on clean profiles; no Recovery Secret flow exists.
- Pairing approval and public-key fingerprint verification tested.
- E2EE encryption/decryption, nonce uniqueness, AAD binding and tamper rejection tested.
- Revocation and rotation tested, including an offline formerly authorized device.
- Encrypted backup/restore tested with the no-recovery limitation; permanent loss when all authorized device keys are lost is disclosed and accepted by owner.
- Logs, telemetry and error handling verified to contain no plaintext or secrets.
- No unresolved critical/high security issue.
- Owner explicitly approves real-data enablement as a separate decision.

## 12. Owner decisions — accepted for the design

The owner has selected the following policy on 2026-11-18:

| Decision | Approved policy | Security consequence |
|---|---|---|
| Recovery | No Recovery Secret and no recovery envelope | Loss of every authorized device/key store means permanent data loss |
| Device administration | Both approved Pilot machines are workspace administrators | Either machine can approve/revoke devices and initiate key rotation; compromise of either admin can compromise workspace membership |
| Lost-device response | Mandatory full re-encryption | All active notes and retained versions in scope must be re-encrypted under a new DEK before old epoch material is retired |
| Metadata | Accept visible operational metadata | Hub may see IDs, ciphertext sizes, timestamps, operation types and sync frequency, but not plaintext note content |

### Administrative scope and safeguards
- The first device bootstraps the workspace as the initial administrator.
- The first device explicitly approves the second Pilot machine; after approval, both are equal administrators.
- Either administrator may approve or revoke a device and initiate rotation. No single permanent owner device is required for ongoing administration.
- Approval must bind the exact ECDH public-key fingerprint shown to the administrator; a pairing code alone is insufficient.
- Both devices being administrators means there is no two-person approval quorum. A compromised administrator can add an attacker-controlled device or revoke the other machine. This risk is accepted by the selected policy and must be prominent in the UI and audit trail.
- The Pilot scope is the two approved machines. Any third/future device must be explicitly reviewed; do not automatically grant administrator rights to arbitrary newly paired devices.

### Full rotation limits
- Full re-encryption protects the Hub's current stored dataset and future synchronization after migration. It cannot erase historical plaintext, old DEKs or ciphertext already copied by a lost/compromised device.
- A surviving administrator must complete and verify migration of all active notes and retained versions in scope, verify encrypted backup, and only then retire old key envelopes and old epoch material.
- If the surviving administrator is unavailable or its key store is lost before migration/enrollment is complete, there may be no recovery path.

### Metadata accepted
The first real-data release may expose workspace/device/note/operation identifiers, ciphertext sizes, server versions, timestamps, operation types and sync frequency to the Hub. Plaintext titles and contents remain encrypted. Any future requirement to hide metadata requires a separate protocol design.

These decisions close the four owner questions, but do not constitute security review or approval to use real data. The E2EE design remains a proposal until implementation, independent review, test gates and a separate explicit real-data approval are complete.
