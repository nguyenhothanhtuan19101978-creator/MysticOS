# MysticOS Shared Notes — E2EE Lifecycle Proof Plan 40.18.2

- Status: **PROOF PLAN COMPLETE — IMPLEMENTATION EVIDENCE NOT YET COLLECTED — REAL-DATA RELEASE BLOCKED**
- Date: 2026-11-20
- Branch: `main`
- Governing design: [E2EE Key Lifecycle and Threat Model](./SHARED_NOTES_E2EE_KEY_LIFECYCLE.md)
- Program baseline: [Phase 1 Exit Readiness Baseline 40.18](./SHARED_NOTES_PHASE1_EXIT_READINESS_BASELINE_40_18.md)
- Dependency: 40.18.1-R contract reconciliation and 40.18.1-V vector specification remain subject to owner/security approval.
- Scope: define auditable proof obligations for encryption, key custody, device enrollment, rotation, mandatory full re-encryption, recovery limitations and old-key retirement.
- Boundary: documentation only; no source code, migration, key generation, secrets, device enrollment, data migration, route activation or deployment.

## 1. Gate decision

**40.18.2: PROOF PLAN COMPLETE — EVIDENCE PENDING — NOT A CRYPTOGRAPHIC AUDIT OR IMPLEMENTATION PASS.**

The existing E2EE lifecycle document is a design proposal. This plan converts its claims into evidence requirements. It does not claim any cryptographic, browser-storage, backup, re-encryption or revocation test has passed.

The synthetic-only boundary remains in force. No personal, business, credential, identity or other real data may enter the Pilot. Real-data enablement remains a separate owner decision after independent security review.

## 2. Fixed policy constraints

The proof effort must preserve the accepted design decisions already recorded in the E2EE lifecycle document:

- AES-256-GCM for note payloads; ECDH P-256 + HKDF-SHA-256 for device key wrapping; ECDSA P-256/SHA-256 signing keys remain separate from ECDH keys.
- One random 256-bit workspace DEK per monotonically increasing key epoch.
- Fresh random 96-bit GCM nonce for every encryption invocation under a given DEK.
- Hub receives ciphertext and opaque key envelopes only; no plaintext DEK, plaintext note content, recovery secret or key escrow.
- Both approved Pilot machines have equal administrator rights; this is not a two-person approval quorum.
- No Recovery Secret and no recovery envelope. Loss of every authorized device/key store before replacement enrollment means permanent data loss.
- Lost-device response requires revocation, new DEK distribution to remaining approved devices, full re-encryption of all active notes and retained versions in scope, integrity verification and encrypted-backup verification before old epoch retirement.
- Revocation cannot erase plaintext or keys previously copied to a device. No remote-wipe claim is permitted.
- Operational metadata visibility remains an explicit accepted limitation.

Any proposed change to these policies requires a separate owner/security decision; it must not be introduced as an implementation convenience.

## 3. Proof work packages

### P-01 — Algorithm, key separation and cryptographic interoperability

Evidence required:
- Independently generated deterministic public test vectors for AES-256-GCM, ECDH P-256, HKDF-SHA-256 and ECDSA P-256/SHA-256.
- Exact algorithm identifiers, input/output encodings, byte order, salt length, nonce length, tag handling and failure semantics.
- Two independent runtimes produce matching derived wrapping keys and successfully decrypt the same test envelope.
- Signing and ECDH public/private keys are demonstrably distinct; wrong-purpose and wrong-key use fails closed.
- Negative tests cover altered AAD, ciphertext, tag, nonce, salt, key ID, workspace ID, sender/recipient IDs, key epoch, protocol version and unsupported algorithm.
- No plaintext or key bytes appear in logs, telemetry, URLs, exception messages or Hub request metadata.

Pass condition: independent vectors match byte-for-byte where deterministic; valid envelopes interoperate; all tamper and key-substitution cases fail without returning plaintext.

### P-02 — Nonce uniqueness and retry-safe encryption

Evidence required:
- Production encryption API obtains nonce bytes only from a cryptographically secure random source.
- Every encryption call records a unique operation/encryption identity and persists the complete ciphertext envelope before network transmission.
- Retry after timeout, process crash, tab reload or offline restart transmits the exact persisted nonce+ciphertext+tag bytes; it does not invoke encryption again for the same logical operation.
- A new edit always creates a new operation ID and a fresh nonce.
- A test harness scans a large synthetic corpus for duplicate nonce use under the same DEK and separately verifies that no deterministic timestamp/ID/counter-derived nonce path exists.
- Test concurrent tabs/workers and interrupted Outbox writes; an incomplete envelope is never sent.

Pass condition: no retry re-encrypts a persisted operation; nonce uniqueness and crash consistency are demonstrated by automated evidence. Statistical absence of collisions alone is not proof that the implementation uses a safe nonce-generation path.

### P-03 — Canonical AAD and ciphertext binding

Evidence required:
- Freeze canonical AAD bytes and version for workspace ID, note ID, key epoch and schema version.
- Freeze canonical envelope KDF info and AAD bytes for workspace, sender/recipient device IDs, both ECDH key IDs, algorithms, envelope version and key epoch.
- Publish exact UTF-8 hex and test vectors across both runtimes.
- Alter each bound field independently and verify authentication/decryption fails.
- Cross-workspace, cross-note, cross-recipient, cross-sender and cross-epoch envelope substitution tests.
- Verify malformed Base64URL, incorrect nonce length, truncated tag, oversized payload and unknown crypto version fail closed.

Pass condition: all protocol-bound context is authenticated and every substitution/tamper case fails without exposing plaintext.

### P-04 — Browser private-key persistence and endpoint boundary

Evidence required on each supported target machine and exact browser version:
- Generate separate non-extractable signing and ECDH private CryptoKeys where supported.
- Persist and reload CryptoKeys from IndexedDB after tab close, browser restart, OS restart and browser upgrade.
- Verify key identity/fingerprint continuity after restart and verify that an unavailable/corrupted store blocks enrollment and protected operations.
- Test clean profile, profile reset, browser data clear, OS account migration and disk restore behavior.
- No silent exportable-key fallback. Any fallback requires a new explicit security review.
- Confirm application CSP, dependency controls, output encoding and minimal third-party script posture before real-data release.
- Document the residual risk that same-origin malicious JavaScript can invoke a non-extractable key while the app is unlocked.

Pass condition: both target machines reliably persist and use keys as designed, and every loss/corruption case fails closed with accurate user messaging.

### P-05 — Device enrollment and DEK envelope delivery

Evidence required:
- Pairing code alone cannot authorize workspace access.
- Administrator sees and confirms the exact recipient ECDH public-key fingerprint.
- Hub receipt/trust verification and approved-device state are required before the client accepts a DEK envelope.
- Sender derives ECDH shared secret with recipient public key; recipient derives the same secret with sender public key; HKDF context is byte-identical.
- Envelope binds workspace, sender, recipient, key IDs, algorithm, epoch and protocol version.
- Wrong recipient key, substituted public key, stale/revoked device, wrong workspace or stale epoch fails.
- DEK never appears in Hub request/response, database, logs or telemetry in plaintext.

Pass condition: only the intended approved device imports the expected DEK and all substituted/unauthorized recipient cases fail closed.

### P-06 — Revocation and offline-device behavior

Evidence required:
- Revoke a synthetic device and prove Hub denies subsequent challenge, Push, Pull, enrollment-status and envelope retrieval according to the approved protocol.
- Device that is offline during revocation may retain cached plaintext and old keys; test and document this residual limitation.
- On next Hub contact, stale local approved cache cannot override Hub revocation.
- Revoked device cannot obtain new key envelopes or new epoch material.
- Surviving approved administrator can continue local work and begin the approved replacement/rotation process.
- Audit records show actor, target device, decision, time, key epoch and result without exposing secrets or plaintext.
- No test or UI wording claims remote wipe or erasure of previously copied data.

Pass condition: future Hub access and future key distribution are denied after revocation, while known offline residual access is accurately documented.

### P-07 — Mandatory full re-encryption and resumability

This is a release-critical proof package. The E2EE design requires re-encryption of **all active notes and all retained versions in scope** after device loss/compromise.

Required migration manifest fields:
- workspace ID, source key epoch, target key epoch and immutable migration ID;
- deterministic inventory boundary/snapshot and total item/version count;
- per-item opaque ID, source ciphertext digest, target ciphertext digest and completion state;
- retry attempt and last durable checkpoint;
- integrity verification result and encrypted-backup verification reference;
- explicit terminal status and old-key retirement eligibility.

Required behaviors:
1. Freeze the migration inventory boundary so new edits cannot be silently omitted. Define how concurrent writes are dual-written or queued and later included.
2. Re-encrypt each item/version with the new DEK and fresh nonce; preserve logical note identity and required history semantics.
3. Persist each output durably before marking that item complete.
4. Resume after browser close, device restart, network loss, Hub outage and process crash without skipping or double-counting items.
5. Idempotent retry for an already completed item returns the same stored output; it must not re-encrypt the same logical migration item with the same operation identity.
6. Detect missing, duplicated, corrupted, unsupported-version and undecryptable source records.
7. Reconcile inventory counts and per-item digests; a count match alone is insufficient.
8. Verify all active notes and all retained versions are readable under the new epoch on every surviving approved device.
9. Keep old epoch material available to the migration process until every verification and backup gate passes.
10. Abort safely on source integrity failure; never retire the old key to make a failed migration appear complete.

Pass condition: inventory is complete, every in-scope item/version has a verified target ciphertext, resume/retry tests pass, both surviving devices decrypt the migrated dataset, and no old-epoch-only item remains.

### P-08 — Encrypted backup and restore verification

Evidence required:
- Backup contains encrypted note payloads, opaque key envelopes, schema/crypto versions and required sync metadata only.
- No plaintext DEK, signing private key, ECDH private key, recovery secret or plaintext note content appears in the backup.
- Verify backup integrity and completeness before and after full re-encryption.
- Restore into an isolated clean profile and prove a surviving authorized device can provide the required envelope.
- Test interrupted backup, truncated/corrupt archive, wrong workspace, stale epoch, partial Outbox, older schema and duplicate records.
- Verify a backup without any surviving authorized key is not independently recoverable and UI/documentation clearly states this.
- Backups are not treated as proof of successful migration until restored and checked.

Pass condition: backup integrity and restore are demonstrated with synthetic data; the no-recovery limitation is explicit and cannot be bypassed by an undocumented secret path.

### P-09 — Old-key retirement gate

Old DEK/key-envelope material may be retired only after all of the following evidence exists:
- complete immutable migration inventory;
- all active notes and retained versions re-encrypted;
- per-item integrity verification and cross-device decryption verification;
- encrypted backup created after migration and successfully restored/tested;
- no pending Outbox, unresolved migration item or old-epoch dependency;
- surviving approved device set reconciled against Hub state;
- audit record of owner-authorized retirement decision;
- independent security reviewer sign-off.

Retirement must be atomic with the recorded eligibility decision where supported. If any condition is unknown, failed or unverified, old key material remains available and release stays blocked. Never delete the only key capable of decrypting retained ciphertext.

### P-10 — No-recovery and catastrophic-loss UX

Evidence required:
- Workspace initialization explains no Recovery Secret/no recovery envelope.
- Device/profile removal explains irreversible consequences.
- User acknowledges that losing every authorized device/key store makes encrypted notes permanently unrecoverable.
- Backup wording never implies independent decryption or recovery.
- Test that no hidden recovery route, escrow key, support override or undocumented master key exists in client, Hub, schema, deployment configuration or operational runbook.

Pass condition: owner-approved disclosure is visible at the relevant destructive points and the technical design contains no alternate recovery mechanism.

## 4. Required test matrix

| Scenario | Expected result | Required evidence |
|---|---|---|
| Valid envelope across two runtimes | Decrypts same DEK | Independent vector + runtime logs |
| AAD/context tampered | Authentication failure | Negative vector; no plaintext |
| Same operation retry | Exact persisted ciphertext resent | Outbox persistence trace |
| New edit | New operation and nonce | Nonce/operation audit fixture |
| IndexedDB key missing | Fail closed | Browser test on both machines |
| Wrong recipient fingerprint | Enrollment/envelope rejected | UI + protocol test |
| Device revoked while online | Future Hub access denied | Integration test |
| Device revoked while offline | Cached data may remain; next Hub access denied | Offline/online transition test |
| Re-encryption interrupted | Resume without omissions | Crash/restart test |
| Re-encryption source corrupt | Migration blocked; old key retained | Integrity failure test |
| Backup corrupted | Restore rejected | Backup negative test |
| All authorized key stores lost | Permanent unrecoverability disclosed | UX + no-recovery architecture review |
| Old-key retirement requested early | Denied | Guard/invariant test |

## 5. Evidence artifact requirements

Each proof result must include:
- stable test ID and exact protocol/design revision;
- synthetic fixture identifier and immutable input digest;
- browser/runtime/OS and library versions;
- exact command or test invocation and exit status;
- relevant output with secrets/plaintext redacted;
- before/after state snapshot for persistence/transaction claims;
- independent reviewer and date;
- explicit PASS / FAIL / BLOCKED disposition;
- known limitations and follow-up issue.

Screenshots alone are not sufficient for cryptographic correctness, nonce uniqueness, transaction atomicity or migration completeness. Provide machine-readable test output and reproducible commands alongside any UI evidence.

## 6. Dependency and sequencing

1. Obtain owner/security decision on 40.18.1-R proposals C-01 through C-07 and the 40.18.1-V vector specification.
2. Amend the normative API and Enrollment contracts together only after approval.
3. Freeze E2EE envelope/AAD/KDF canonical byte contracts and publish independent vectors.
4. Complete P-01 through P-05 in isolated synthetic environments before any real-data key flow.
5. Complete P-06 through P-10, including full re-encryption, backup restore and old-key retirement guards.
6. Obtain independent security review of implementation and evidence.
7. Obtain a separate explicit owner decision for real-data enablement.

No step in this sequence is authorization to deploy or to use real data.

## 7. Open design questions requiring explicit resolution

- Exact retained-version inventory boundary and retention semantics.
- How edits arriving during full re-encryption are frozen, dual-written or queued without losing ordering.
- Whether migration runs entirely on one surviving admin device or may be safely resumed by another approved device.
- How migration manifest/checkpoints are authenticated and protected from rollback or omission.
- Exact encrypted backup container format, integrity manifest and restore compatibility policy.
- Exact old-epoch retirement representation and how all devices prove no dependency remains.
- Browser support matrix and minimum IndexedDB CryptoKey persistence guarantees.
- Whether device revocation invalidates existing cached envelope retrieval tokens immediately; define exact Hub enforcement point.
- Exact UX wording and acknowledgement evidence for irreversible no-recovery consequences.

These questions are blockers for implementation details where they affect correctness. This plan does not guess their answers.

## 8. Explicit non-authorization

This document does not authorize:
- E2EE source implementation or enabling encryption for real notes;
- generation/import/rotation of production DEKs, signing keys or ECDH keys;
- device enrollment, revocation or live key-envelope distribution;
- database schema or migration changes;
- full re-encryption of any real dataset;
- backup export/import of real user data;
- endpoint, feature flag, Worker, AWS or Cloudflare activation;
- real-data sync or production release.

## 9. Gate disposition

**40.18.2: PROOF PLAN COMPLETE — IMPLEMENTATION EVIDENCE PENDING — REAL-DATA RELEASE BLOCKED.**

The next safe gate is 40.18.3, a read-only two-administrator and enrollment threat review, while 40.18.1 owner/security approvals remain outstanding. No source or infrastructure action is implied.
