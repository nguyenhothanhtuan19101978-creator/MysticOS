# MysticOS Shared Notes — API & Cryptographic Contract Reconciliation Proposal 40.18.1-R

- Status: **DOCUMENTATION PROPOSAL COMPLETE — OWNER / SECURITY APPROVAL REQUIRED — NOT YET NORMATIVE**
- Date: 2026-11-20
- Branch: `main`
- Parent review: [API & Cryptographic Contract Review 40.18.1](./SHARED_NOTES_API_CRYPTO_CONTRACT_REVIEW_40_18_1.md)
- Governing contracts: [API and Data Contract](./SHARED_NOTES_API_CONTRACT.md), [Device Enrollment and Pairing Protocol](./SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md)
- Scope: reconcile findings C-01 through C-07 with explicit, testable proposed wire semantics
- Change boundary: documentation only; no source, schema, migration, route, key, secret, trust pin, flag or deployment change

## 1. Decision and effect

This document proposes one consistent resolution for each finding C-01 through C-07. It is deliberately a proposal rather than an unapproved silent rewrite of the existing normative v1 contract.

**No proposed amendment in this document becomes effective until the owner and security reviewer explicitly approve it and the two governing contracts are updated together.** Until then, the original contract remains the implementation baseline, the ambiguities remain release blockers, and no new route or client behavior may be inferred from this proposal.

Recommended disposition: accept the seven proposals as a coordinated v1 contract clarification, then publish shared positive and negative vectors before any source implementation.

## 2. C-01 — One administrator-approval route

**Proposed canonical route**

`POST /v1/devices/{pendingDeviceId}/approve`

This matches the detailed Enrollment Protocol §4.3 and §8. The API Contract §7.2 summary should be changed from `POST /v1/devices/approve` to this exact path.

Rules:
- `pendingDeviceId` is a lowercase canonical UUIDv4 path segment.
- The target device ID MUST NOT also appear in the JSON body. A body field named `deviceId`, `pendingDeviceId`, or equivalent target selector is rejected as an unknown/forbidden field.
- The protected-request signature binds the exact method and exact path/query derived from the incoming Request. The Hub MUST NOT authorize a target selected from an unsigned body field.
- The Hub loads the target by the path ID and verifies it is pending, belongs to the authenticated administrator's workspace, and still satisfies the approval policy.
- Fingerprint confirmation remains mandatory and is checked against the stored pending-device record inside the approval transaction.

**Required negative vectors:** signature for device A presented on path for device B; target ID duplicated in body; target in another workspace; target no longer pending. All fail without mutation.

## 3. C-02 — Versioned canonical bytes for Push idempotency

### 3.1 Keep the two hashes distinct

The contract MUST distinguish these independent digests:

1. **Transport body digest:** SHA-256 over the exact raw HTTP body bytes, before JSON parsing. This is the value bound to the challenge signature. Whitespace and JSON property order therefore affect this digest.
2. **Semantic operation digest:** SHA-256 over the versioned canonical representation of one validated `SyncOperation`. This is persisted for `operationId` idempotency. It is independent of HTTP whitespace and object-property order.

The Hub MUST authenticate the exact raw body first, then parse that same byte array using a strict parser, then validate the schema and compute semantic hashes. It MUST reject duplicate JSON object member names before semantic processing; a normal JSON.parse implementation that silently keeps the last duplicate member is not sufficient by itself.

### 3.2 Proposed canonicalization profile

- Canonicalization identifier: `mysticos-push-operation-jcs-v1`.
- Canonical JSON algorithm: RFC 8785 JSON Canonicalization Scheme (JCS), UTF-8 output.
- Hash input bytes:

```text
MYSTICOS-SHARED-NOTES-PUSH-OPERATION-CANONICAL-V1\n
<JCS-UTF8-BYTES-OF-ONE-VALIDATED-SYNC-OPERATION>
```

The displayed newline above is one LF byte. There is no additional prefix newline and no trailing newline after the JCS bytes.

- Digest: lowercase hexadecimal SHA-256 of the complete byte sequence above.
- The canonical object is the complete validated `SyncOperation`, containing exactly the contract fields `operationId`, `schemaVersion`, `workspaceId`, `deviceId`, `entityType`, `entityId`, `operation`, `baseVersion`, `createdAt`, and `payload`.
- Unknown properties are rejected at every object level. The canonical object contains no transport-only headers or challenge metadata.
- Optional `UPDATE.changes.title` and `UPDATE.changes.content` are represented only when present. Omitted is not equivalent to null; null is invalid for these fields. At least one must be present.
- `baseVersion` is either JSON null for CREATE or a positive safe integer for UPDATE/DELETE/RESTORE. Floating-point, exponent-form, negative, fractional and unsafe integer versions are rejected before canonicalization.
- All timestamp fields must satisfy the existing exact UTC RFC 3339 millisecond grammar. They are not rewritten or normalized before hashing.
- String values are preserved as supplied; no Unicode normalization is performed by canonicalization. Invalid Unicode/surrogate sequences are rejected. NFC requirements for device labels remain governed by the Enrollment Protocol and do not silently extend to note title/content.
- JCS determines object-member ordering and string escaping. Array order is preserved.
- The top-level Push `workspaceId` is a batch envelope field and is not repeated in the semantic hash prefix. Every operation's own `workspaceId` is included in its canonical object and must equal the envelope and authenticated principal under C-04.

The idempotency record MUST persist the canonicalization identifier alongside the digest and final outcome. An existing record with no version marker MUST NOT be reinterpreted under this proposal. Any migration of legacy records requires a separately reviewed compatibility plan.

### 3.3 Replay behavior

- Same `operationId` + same canonicalization identifier + same digest: return the original durable outcome.
- Same `operationId` with a different digest or canonicalization identifier: return `409 IDEMPOTENCY_KEY_REUSE`; no mutation.
- The idempotency record and accepted note projection/Change Log entry remain one atomic commit.
- A client timeout never authorizes a new operation ID for the same logical mutation.

**Required vectors:** property-order equivalence; insignificant whitespace changes; omitted vs null; duplicate member names; unknown member; altered workspace/device IDs; composed vs decomposed Unicode; invalid surrogate; timestamp variation; integer boundary; same ID/same semantic operation; same ID/changed semantic operation.

## 4. C-03 — Bind all pending-status identifiers in the signed target

**Proposed exact request target**

`/v1/devices/enrollment-status?deviceId=<deviceId>&pairingRequestId=<pairingRequestId>&pairingSessionId=<pairingSessionId>`

Canonical query rules:
- The exact parameter names and order are as shown: `deviceId`, then `pairingRequestId`, then `pairingSessionId`.
- Each value is a lowercase canonical UUIDv4 string. UUID characters require no percent-encoding.
- No extra parameters, duplicate parameters, empty values, alternate encodings, reordered parameters, fragments or trailing separators are accepted.
- The verifier derives the actual path/query from the incoming Request and verifies the signature over that exact target. It does not reconstruct a different target from parsed query values before signature verification.
- The signature canonical string remains the existing four-line form: protocol prefix, `GET`, exact path/query, timestamp; the three identifiers are therefore all cryptographically bound.
- After signature verification, the Hub checks that the tuple identifies one pending enrollment attempt and that the signing public key belongs to that pending device. A valid signature for one tuple cannot read another tuple's status.
- Any mismatch returns the same safe authentication failure; the response must not disclose whether a device, session or request ID exists.

**Required negative vectors:** alter each ID independently; reorder parameters; duplicate a parameter; add an unknown parameter; encode UUID characters differently; use another pending device's valid signature.

## 5. C-04 — Bind every Push identity to the authenticated principal

Before the first operation transaction begins, the Hub MUST validate the entire Push envelope and enforce all of the following:

1. The authenticated device is currently approved and belongs to exactly one workspace.
2. Top-level request `workspaceId` equals the authenticated device's workspace ID.
3. Every operation's `workspaceId` equals both the top-level workspace ID and authenticated workspace ID.
4. Every operation's `deviceId` equals the authenticated device ID from the verified protected-request context.
5. Every operation has the supported `entityType`, schema version and envelope shape.
6. No batch may contain mixed workspace IDs or mixed device IDs.

If any identity binding fails, reject the whole batch before starting any per-operation transaction. Do not return a partially processed batch for a principal-binding failure. The server MUST NOT trust a caller-selected body `deviceId` as the authenticated identity.

This whole-envelope validation is distinct from per-operation business validation: once identity binding succeeds, the existing per-operation atomic outcome model may return accepted/conflict/rejected results independently.

**Required negative vectors:** wrong top-level workspace; one operation with another workspace; one operation with another device; mixed workspace batch; mixed device batch; device revoked between challenge issuance and Push processing. No note or idempotency mutation may occur on an identity-binding failure.

## 6. C-05 — Separate invalid cursors from genuinely expired cursors

The proposed error taxonomy is:

| Condition | HTTP | Stable code | Client behavior |
|---|---:|---|---|
| Malformed token, invalid encoding or invalid token structure | 400 | `CURSOR_INVALID` | Preserve local data; surface recoverable protocol error; do not resync |
| Unknown token, wrong workspace, wrong device or invalid scope | 400 | `CURSOR_INVALID` | Same generic response; do not disclose token existence or another device's state; do not resync |
| Recognized cursor that became unusable only under a separately approved retention/compaction policy | 410 | `CURSOR_EXPIRED` | Staged full resync may begin only if that recovery protocol is enabled and independently gated |
| Hub cannot determine cursor validity because of transient storage/service failure | 503 | `HUB_UNAVAILABLE` | Retry with backoff; do not resync |

Pilot-specific rule:
- The current Pilot has no cursor or Change Log expiry. Therefore it MUST NOT emit `410 CURSOR_EXPIRED` for malformed, unknown, cross-workspace or cross-device values.
- In the no-expiry Pilot, an unrecognized or incorrectly scoped token returns the generic `400 CURSOR_INVALID`.
- No current client may initiate staged full resync from `CURSOR_INVALID`.
- The 410 path remains dormant until a separately reviewed retention/compaction policy defines what is retained, how expiry is recognized, and how the resync endpoint is protected and rate-limited.
- Every failure path preserves local notes, Outbox, conflicts and the last known good cursor.

This proposal supersedes the existing broad 410 row and the compatibility wording in API Contract §5 only after approval and synchronized contract publication.

## 7. C-06 — Idempotent and atomic conflict resolution

### 7.1 Proposed request shape

All resolution choices carry:
- `requestId`: client-generated UUIDv4, stable across retries of one logical resolution;
- `expectedServerVersion`: positive integer reviewed by the user;
- `choice`: exactly `KEEP_HUB`, `KEEP_LOCAL` or `MERGE`.

Additional fields:
- `resolutionOperationId`: required UUIDv4 for `KEEP_LOCAL` and `MERGE`; generated once by the client and reused on retry.
- `mergedContent`: required only for `MERGE`; forbidden for the other choices.
- `KEEP_LOCAL` reuses the preserved candidate content, not a client-supplied replacement body.
- Unknown fields are rejected.

The canonical resolution digest uses the same strict JSON parsing and RFC 8785 JCS rules as C-02, but a separate domain prefix and identifier:

```text
MYSTICOS-SHARED-NOTES-CONFLICT-RESOLUTION-CANONICAL-V1\n
<JCS-UTF8-BYTES-OF-ONE-VALIDATED-RESOLUTION-REQUEST>
```

Persist `requestId`, canonicalization identifier, digest and immutable final outcome. Same ID/same digest returns the original result. Same ID/changed digest returns `409 IDEMPOTENCY_KEY_REUSE` without mutation.

### 7.2 Atomic outcome rules

- **KEEP_HUB:** in one transaction, verify conflict is unresolved and the current note version equals `expectedServerVersion`; mark the conflict resolved with `KEEP_HUB`. No note mutation or new note operation is created.
- **KEEP_LOCAL:** in one transaction, verify the conflict is unresolved and current note version equals `expectedServerVersion`; create one new UPDATE using the preserved candidate content and `resolutionOperationId`; write its idempotency record and Change Log/note projection; mark the conflict resolved with `KEEP_LOCAL`; persist the resolution request outcome.
- **MERGE:** same transaction boundaries as KEEP_LOCAL, using the supplied `mergedContent` for the new UPDATE and recording `MERGE`.
- For KEEP_LOCAL/MERGE, the new operation uses `baseVersion = expectedServerVersion`; it is a new logical note mutation, never a rewrite of the original conflicted operation.
- The resolution idempotency record, conflict transition, resulting note mutation (if any), operation idempotency record and Change Log entry MUST commit or roll back together.
- A unique constraint or equivalent transactional guard permits at most one successful resolution for a conflict. Concurrent requests cannot both resolve it.
- If the current note version differs from `expectedServerVersion`, return a fresh conflict/review-required result; do not mark the original conflict resolved and do not mutate the note.
- If the same request is retried after a lost response, return the stored resolution result. A different request ID attempting to resolve an already resolved conflict receives a stable already-resolved conflict outcome and cannot create a second note operation.

**Required vectors:** lost response/retry for each choice; same request ID with altered choice/content/version; two concurrent KEEP_HUB requests; KEEP_LOCAL racing MERGE; note version change before commit; crash/rollback between every logical write; replay after successful commit.

## 8. C-07 — Explicitly separate four state machines

The following table is the proposed vocabulary. A session, device, local request and local identity are different records; their states MUST NOT be overloaded into one shared enum.

| Layer | Proposed states | Meaning / transition authority |
|---|---|---|
| Pairing session (Hub) | `issued` → `claimed_pending` → `approved`; terminal alternatives `cancelled`, `rejected`, `expired` | `issued` is created by an approved admin; valid pair claim consumes the code and moves to `claimed_pending`; approval transaction moves it to `approved`; creator/admin policy may cancel; admin may reject; expiry worker/transaction marks expired. Terminal states never reopen. |
| Hub device | `pending` → `approved` → `revoked`; pending may instead become terminal `rejected` or `expired` | Pair claim creates pending; approved admin transaction approves; admin revocation makes approved device revoked; reject/expiry permanently deny pending device. No terminal device state reactivates. |
| Local enrollment request | `prepared`, `submitted`, `outcome_unknown`, `pending`, `approved`, `rejected`, `expired`, `cancelled` | Client-owned durable attempt record. Unknown outcome is retry/query state, not Hub authorization. Same request ID and canonical proof are retained for retries. Terminal results require a new pairing session/request. |
| Local identity cache | `unpaired`, `pending`, `approved`, `revoked` | Client cache only. Hub receipt verification and trust-state checks govern local approval; Hub authorization remains authoritative on every protected request. Rejected/expired/cancelled pending attempts return the local identity to `unpaired`; revoked identity is terminal and replacement uses a new Hub device ID and fresh keys. |

Mapping requirements:
- A Hub pairing session in `claimed_pending` maps to a Hub device in `pending`, local enrollment request `pending`, and local identity cache `pending`.
- A successful administrator approval maps the session to `approved`, device to `approved`, enrollment request to `approved`, and local identity to `approved` only after signed receipt verification and durable trust-state acceptance.
- Rejected/expired/cancelled pairing attempts are terminal at the session/request layer. The Hub device record, if already created, is terminal `rejected` or `expired`; it is never reused for a new attempt.
- Device revocation maps the Hub device and local identity to `revoked`; it does not rewrite the historical pairing session or erase local cached data.
- A local `outcome_unknown` state MUST NOT enable protected requests.
- The exact persistence enum and migration mapping must be reviewed against existing D1 constraints before any schema change. This proposal does not authorize a migration.

**Required transition tests:** every allowed transition; every forbidden transition; expiry racing approval; reject racing approval; duplicate pair request; replay after terminal state; revoked device attempting reactivation; local stale cache attempting protected sync.

## 9. Shared vector package required before implementation

A separate vector artifact must publish exact inputs, canonical UTF-8 bytes (hex), SHA-256 digest, signature bytes where applicable, expected result and implementation/runtime provenance for:

1. Push semantic operation canonicalization v1 (C-02).
2. Challenge raw-body hashing, including empty Pull body and byte-preserving parse path.
3. Pending-status exact target/signature binding (C-03).
4. Push principal binding and whole-batch rejection (C-04).
5. Cursor error classification and resync eligibility (C-05).
6. Conflict-resolution canonicalization, idempotency and transaction outcomes (C-06).
7. Four-layer state transition matrix (C-07).
8. Approval route path binding and target-ID substitution (C-01).

At least two independent implementations/runtimes must consume the same published fixtures. A test that only calls one implementation's own encoder and decoder is not independent interoperability evidence.

## 10. Approval checklist

- [ ] Owner accepts the canonical approval path and body prohibition (C-01).
- [ ] Owner/security reviewer accepts JCS profile, Unicode policy, strict duplicate-key rejection and versioned digest (C-02).
- [ ] Owner/security reviewer accepts exact pending-status query grammar (C-03).
- [ ] Owner/security reviewer accepts whole-batch identity rejection before transactions (C-04).
- [ ] Owner accepts cursor taxonomy and dormant 410/resync behavior (C-05).
- [ ] Owner/security reviewer accepts conflict-resolution request and atomic transaction semantics (C-06).
- [ ] Owner/security reviewer accepts four distinct state machines and terminal states (C-07).
- [ ] API Contract and Enrollment Protocol are updated together with matching endpoint/error/state tables.
- [ ] Shared positive/negative vectors are published and independently verified.
- [ ] Existing tests and any persisted idempotency/state records have a reviewed compatibility plan.
- [ ] Synthetic-only restriction remains unchanged; real-data/E2EE/production gates remain closed.

## 11. Explicit non-authorization

This proposal does not authorize:
- source-code changes or route implementation;
- D1 schema or migration changes;
- enabling enrollment, challenge, Push, Pull or resync routes;
- creating, importing or rotating any signing key or trust anchor;
- provisioning Cloudflare/AWS resources, secrets, bindings or credentials;
- deployment, network activation, real-data sync or E2EE release.

## 12. Gate disposition

**40.18.1-R: PROPOSAL COMPLETE — OWNER / SECURITY APPROVAL PENDING — IMPLEMENTATION BLOCKED.**

Once the owner accepts or revises these decisions, the next safe step is to amend the two normative contract documents in one coordinated documentation change and publish the independent vector specification. Until then, the 40.18 Phase 1 exit gate remains unmet.


## 13. Follow-up vector specification — 40.18.1-V

The required cross-runtime fixture inventory and verification protocol are now specified in [SHARED_NOTES_API_CRYPTO_VECTOR_SPECIFICATION_40_18_1_V.md](./SHARED_NOTES_API_CRYPTO_VECTOR_SPECIFICATION_40_18_1_V.md).

The vector specification defines V-01 through V-08, deterministic synthetic identifiers, raw-byte and semantic-hash separation, signature fixture requirements, two-runtime independence, zero-mutation assertions and completion gates. It intentionally does not claim executable fixture bytes, expected digests, signatures or runtime test results have been generated.

Owner/security approval of this proposal remains pending. No normative contract was changed and no implementation, route, migration, key, secret or deployment was authorized.
