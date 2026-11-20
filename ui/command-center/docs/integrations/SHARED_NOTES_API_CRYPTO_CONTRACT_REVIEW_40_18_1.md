# MysticOS Shared Notes — API & Cryptographic Contract Review 40.18.1

- Status: **READ-ONLY REVIEW COMPLETE — RECONCILIATION PROPOSAL PUBLISHED — OWNER / SECURITY APPROVAL PENDING — IMPLEMENTATION BLOCKED**
- Date: 2026-11-20
- Branch: main
- Parent gate: `SHARED_NOTES_PHASE1_EXIT_READINESS_BASELINE_40_18.md`
- Review scope: API Contract, Device Enrollment Protocol, Hub receipt signer and durable signing processor
- Change scope: documentation only; no source, schema, migration, route, secret, trust pin or deployment changes

## 1. Gate decision

The review confirms that the repository has a substantial normative contract and isolated, locally tested cryptographic building blocks. It does **not** yet have one fully unambiguous, cross-document wire contract that can safely be implemented or activated.

**40.18.1 disposition: review complete; seven proposed contract resolutions are recorded in 40.18.1-R. Normative contract approval and independent test vectors remain outstanding.**

The review identified four blocking contract issues:
1. Device-approval endpoint path differs between the API Contract and Enrollment Protocol.
2. Push operation idempotency refers to a canonical request hash without defining canonical bytes for the note-operation envelope.
3. Pending enrollment-status proof does not explicitly bind all required identifiers unless they are placed in the signed path/query.
4. Push batch/workspace/device binding rules need explicit equality checks against the authenticated principal.

It also records three important clarification items: cursor error semantics, conflict-resolution idempotency, and enrollment/session state vocabulary.

No finding below is permission to change a live protocol silently. Resolve the normative documents first, then update implementation and vectors in a separately reviewed change.

## 2. Source inventory reviewed

| Artifact | Reviewed scope | Finding |
|---|---|---|
| `SHARED_NOTES_API_CONTRACT.md` | operation schema, Push/Pull, conflict, authentication, limits, errors, local transactions | Normative API contract; several wire details need closure |
| `SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md` | bootstrap, pairing, proof canonicalization, approval, status polling, receipts, trust | Normative enrollment design; more detailed than API summary |
| `hubReceiptSigner.ts` | fixed purpose/algorithm, UTF-8 payload, DER→P1363, independent public-key verification | Good isolated signer boundary; not a live provider |
| `enrollmentSigningProcessor.ts` | lease claim, provider timeout/abort, completion fencing, quarantine/requeue | Good isolated processor boundary; not mounted to HTTP/cron |
| `enrollmentStore.ts` | D1 transaction claims and signing-job persistence | Local persistence boundary only; does not establish live route behavior |

The source-level signer accepts an exact canonical payload and independently verifies the provider result against a separately supplied trusted public key. The processor uses a 60-second default lease and 30-second provider timeout with a five-second safety margin. These properties do not provision a key, establish the trust anchor, or demonstrate provider/workload identity.

## 3. Blocking findings

### C-01 — Approval endpoint path mismatch

**Severity: BLOCKER — wire-contract ambiguity**

- API Contract §7.2 lists `POST /v1/devices/approve`.
- Enrollment Protocol §4.3 and §8 list `POST /v1/devices/{pendingDeviceId}/approve`.

The protocol-specific path carries the target device identity in the URL and is repeated in the endpoint summary. The API Contract summary must not publish a competing route.

**Required resolution**
- Select one exact path. Recommended canonical path: `POST /v1/devices/{pendingDeviceId}/approve`.
- Update API Contract §7.2 and every endpoint registry/example to match.
- Specify whether the target ID is forbidden in the body, and bind the exact path in the protected-request signature.
- Add a negative vector proving a signature for one pending device cannot approve another device.

### C-02 — Push per-operation canonical hash is underspecified

**Severity: BLOCKER — idempotency integrity**

API Contract §4 requires a canonical request hash for each `operationId`, but does not define the canonical byte representation of a SyncOperation. Protected-request authentication hashes exact raw HTTP body bytes; that is a different digest and must not be confused with semantic per-operation idempotency.

Without a normative representation, implementations can disagree on property order, omitted versus null fields, duplicate JSON keys, number formatting, Unicode handling, unknown fields, or whether the top-level workspace is part of each operation's hash.

**Required resolution**
- Define one canonicalization version and exact UTF-8 bytes for the full semantic operation, including every identity and version field.
- Define duplicate JSON-key rejection before semantic processing; reject unknown fields; define absent/optional-field behavior; define Unicode normalization policy; define integer constraints and canonical timestamp grammar.
- Explicitly distinguish:
  1. raw HTTP body SHA-256 used by challenge binding; and
  2. canonical per-operation SHA-256 used by `operationId` idempotency.
- Persist the canonicalization version with the idempotency record or otherwise make version migration unambiguous.
- Add cross-runtime vectors for same semantic operation with reordered JSON keys, changed optional fields, changed workspace/device IDs, Unicode edge cases, and same-ID/different-content replay.

Do not silently switch existing idempotency records to a new canonicalization rule.

### C-03 — Pending enrollment-status proof must bind every required identifier

**Severity: BLOCKER — proof-of-possession binding ambiguity**

Enrollment Protocol §4.3 requires the pending-status request to identify `deviceId`, `pairingSessionId` and `pairingRequestId`, but the displayed canonical proof contains only method, exact path/query and timestamp. The document does not explicitly require those three identifiers to be encoded in the signed path/query or otherwise included in the canonical bytes.

If any identifier is carried outside the signed path/query (for example, an unsigned header or body), the proof does not cryptographically bind it.

**Required resolution**
- Either define the exact query parameter names, canonical ordering, encoding and duplicate-parameter rejection so all three identifiers are part of `exact-path-and-query`; or include each identifier as its own canonical line.
- Bind the request to the expected enrollment attempt and pending device record server-side.
- Specify that changing any one identifier invalidates the signature and returns a uniform safe authentication failure.
- Add vectors for changed device ID, session ID, request ID, query order, percent-encoding and duplicate query parameters.

### C-04 — Push workspace/device principal binding must be explicit

**Severity: BLOCKER — cross-tenant / cross-device input ambiguity**

A Push request has a top-level `workspaceId` and each operation also contains `workspaceId` and `deviceId`. The contract defines the authenticated device identity in protected-request headers but does not state all required equality checks as explicit validation invariants.

**Required resolution**
- Require top-level `workspaceId` to equal the authenticated device's current workspace.
- Require every operation's `workspaceId` to equal the top-level workspace and authenticated workspace.
- Require every operation's `deviceId` to equal the authenticated device ID; never authorize based on a caller-selected body value.
- Reject mixed-workspace batches and mixed-device batches before any operation transaction starts.
- Add negative vectors for mismatched top-level/operation workspace and forged operation device ID.

## 4. Clarification findings

### C-05 — Cursor-invalid and cursor-expired semantics are conflated

**Severity: HIGH — recovery and abuse-control ambiguity**

API Contract §5 says unknown, malformed and cross-device cursors return `410 CURSOR_EXPIRED`; §9 tells the client that 410 initiates staged full resync. These are materially different conditions. A malformed or cross-device cursor is not evidence that valid history expired.

**Required resolution**
- Distinguish a genuinely recognized-but-no-longer-usable cursor from malformed, unknown, wrong-workspace or wrong-device tokens.
- Define safe status/error behavior for each case without revealing whether another device's cursor exists.
- Permit staged resync only for the explicitly defined recoverable cursor condition, not as a generic response to arbitrary invalid input.
- Rate-limit resync creation and page reads independently; preserve local data in every failure case.

### C-06 — Conflict resolution needs its own idempotency contract

**Severity: HIGH — retry ambiguity**

API Contract §6 defines `POST /v1/sync/conflicts/{conflictId}/resolve` and version checking, but does not specify a stable resolution request ID, duplicate behavior, or the atomic relationship among conflict status, chosen resolution and any resulting note mutation.

**Required resolution**
- Define a client-generated stable `requestId` for each logical resolution and its canonical request hash.
- Specify same-ID/same-body replay and same-ID/changed-body rejection.
- Define whether KEEP_HUB is a durable conflict-only transaction and how KEEP_LOCAL/MERGE atomically create a new note operation and resolve the conflict.
- State exactly what happens when the Hub version changes between review and commit; retry must not silently overwrite.
- Add lost-response and concurrent-resolution vectors.

### C-07 — Enrollment state vocabulary needs an explicit mapping

**Severity: MEDIUM — state-machine clarity**

Enrollment Protocol §6.2 describes the pairing session as `issued → claimed_pending → approved`, while persistence/source terminology uses `claimed` for the claimed session and `pending` for the device. These may represent separate concepts, but the documents do not provide one canonical mapping table.

**Required resolution**
- Define separate state machines for pairing session, Hub device, local enrollment request and local identity.
- Publish a mapping table with exact wire values, D1 values and client values.
- State which transitions are terminal and which actor/transaction can perform each transition.
- Add transition rejection tests for expired, rejected, cancelled, revoked and replayed states.

## 5. Cryptographic contract review

### 5.1 Areas with a sufficiently specific design baseline

- Enrollment proof canonicalization is newline-delimited UTF-8 with fixed field order and no trailing newline.
- ECDSA signatures are specified as 64-byte IEEE P1363 `r || s`, base64url without padding.
- Enrollment request idempotency excludes randomized ECDSA signature bytes and includes a digest of the one-time capability.
- Device fingerprint input reconstructs public JWKs using exactly `kty, crv, x, y` in that order.
- Enrollment Receipt v2 signs the exact canonical claim sequence and includes `hubKeyId`.
- Receipt verification requires an independently provisioned/release-pinned Hub trust anchor; Trust On First Use and server-provided trust keys are prohibited.
- The signer boundary fixes purpose `mysticos.shared-notes.enrollment-receipt.v1` and algorithm `ECDSA_SHA_256`, converts DER to P1363 and verifies the result against the configured public key.
- The signing processor fences completion with the durable lease token, payload digest, key ID and lease expiry.

### 5.2 Remaining cryptographic acceptance evidence

These are evidence requirements, not claims that the design is wrong:

1. Independent implementation of enrollment canonicalization and receipt verification in a second runtime.
2. Shared known-answer vectors for bootstrap proof, pair proof, device fingerprint, challenge request signature, enrollment receipt v2 and transport receipt.
3. Negative vectors for malformed/noncanonical UTF-8, trailing newline, altered field order, duplicate JSON keys, invalid base64url, non-64-byte P1363, out-of-range P-256 scalars, wrong key ID, wrong purpose, expired receipt and revoked/retired trust key.
4. Verify that exact raw HTTP body bytes are hashed before parsing and that downstream code consumes the same authenticated byte array.
5. Demonstrate challenge one-time consumption and binding to actual method, exact path/query and body digest.
6. Verify trust-state version is checked atomically with durable receipt acceptance; no live key pin currently exists.
7. Cross-machine IndexedDB CryptoKey persistence and restart tests remain separate prerequisites; this review does not establish them.

## 6. Required contract amendment order

1. Amend API Contract §7.2 to resolve C-01.
2. Add a normative Push canonicalization subsection and vectors for C-02.
3. Amend Enrollment Protocol §4.3 for C-03.
4. Add explicit authenticated-principal binding rules to API Contract §4 for C-04.
5. Amend cursor/error behavior for C-05.
6. Add conflict-resolution idempotency and atomicity for C-06.
7. Add the four-layer state mapping for C-07.
8. Run independent vector review before translating any amended contract into routes or source.

Each amendment must be reviewed against all linked contracts and existing tests. Preserve the current synthetic-only boundary.

## 7. Acceptance checklist for 40.18.1

- [ ] C-01 endpoint path is identical in every normative document and endpoint registry.
- [ ] C-02 Push canonical bytes and hash version are fully specified with shared vectors.
- [ ] C-03 pending-status proof binds device, session and request identifiers.
- [ ] C-04 all Push identity fields are bound to the authenticated principal.
- [ ] C-05 cursor error taxonomy cannot trigger resync for arbitrary invalid tokens.
- [ ] C-06 conflict resolution has stable idempotency and atomic transition semantics.
- [ ] C-07 pairing/device/local state machines and mappings are unambiguous.
- [ ] Positive and negative vectors pass in independent client/server implementations.
- [ ] Reviewer evidence and unresolved risks are recorded.
- [ ] No route, key, secret, migration or deployment was activated as part of this gate.

## 8. Final disposition

**40.18.1: REVIEW COMPLETE — CONTRACT AMENDMENTS REQUIRED — BLOCKED.**

The documentation-only reconciliation proposal addressing C-01 through C-07 is now published as [40.18.1-R](./SHARED_NOTES_API_CRYPTO_CONTRACT_RECONCILIATION_PROPOSAL_40_18_1_R.md). It proposes a single approval route, versioned Push canonicalization, signed pending-status identifiers, authenticated-principal binding, cursor error taxonomy, atomic conflict-resolution idempotency and distinct state machines. The proposal is not yet normative: owner/security approval, coordinated amendments to both governing contracts and independent test vectors remain outstanding. Source implementation and endpoint activation remain out of scope.

Real-data synchronization, E2EE release, production trust-anchor provisioning and infrastructure deployment remain prohibited by the parent 40.18 gate.


## 9. Follow-up record — 40.18.1-R

- Reconciliation proposal: [SHARED_NOTES_API_CRYPTO_CONTRACT_RECONCILIATION_PROPOSAL_40_18_1_R.md](./SHARED_NOTES_API_CRYPTO_CONTRACT_RECONCILIATION_PROPOSAL_40_18_1_R.md)
- Proposal status: complete and committed; owner/security approval pending.
- No governing API/enrollment contract was silently changed. The original normative documents remain the active baseline until explicit approval.
- No source, schema, migration, route, key, secret, trust pin, feature flag or deployment was changed.
- Phase 1 exit remains unmet.
