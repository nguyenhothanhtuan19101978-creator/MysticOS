# MysticOS Ghi Chú Chung — API and Data Contract

- Status: normative v1 contract for the synthetic-data Pilot; real-data use and production deployment remain unauthorized
- Date: 2026-11-18
- Target branch: `main`
- Scope: normative client/Hub contract for the synthetic-data Pilot
- Governing documents: [Pilot Technical Specification](./SHARED_NOTES_PILOT_SPEC.md), [Implementation Plan](./SHARED_NOTES_IMPLEMENTATION_PLAN.md)

## 1. Contract principles

1. Local persistence is authoritative for immediate user interaction; the Hub is the shared synchronization authority.
2. Every logical local mutation receives one stable `operationId`. Retries must reuse it.
3. Every server-side note mutation is conditional on `baseVersion`; timestamps never select a winner.
4. The Hub returns a durable, per-operation outcome. A client removes an Outbox item only after receiving and persisting that outcome.
5. Pull is ordered, cursor-based and replay-safe. Applying a page and advancing its cursor is one IndexedDB transaction.
6. Device authorization is independent of Founder Auth and Zalo Auth.
7. The Pilot accepts synthetic test content only. These contracts do not authorize real data or production deployment.
8. JSON examples below are illustrative wire shapes. Implementations must validate all fields and reject unknown or unsupported schema versions.

## 2. Common conventions

### 2.1 Identifiers and timestamps

- `workspaceId`, `deviceId`, `noteId`, `operationId`, `challengeId`, and `conflictId` are opaque UUIDv4 strings generated with a cryptographically secure random source.
- All timestamps are UTC RFC 3339 strings with millisecond precision, e.g. `2026-11-18T03:04:05.123Z`.
- Timestamps are audit/display metadata only. They MUST NOT be used for version ordering or conflict resolution.
- `schemaVersion` is an integer. Initial wire contract version: `1`.
- JSON uses UTF-8 and `Content-Type: application/json`.

### 2.2 Limits for the Pilot

| Limit | Initial contract |
|---|---:|
| Title | 1–200 Unicode code points after trimming |
| Content | 0–100,000 UTF-8 bytes |
| Push batch | 1–50 operations |
| Pull page | 1–200 changes |
| Request body | 256 KiB maximum |
| Pairing code | 32 random bytes, base64url encoded, one use |
| Challenge lifetime | 60 seconds |
| Clock skew | ±5 minutes |

Limits are server-enforced and may be lowered by configuration. The client must handle a lower server-advertised limit. Do not silently truncate note content.

### 2.3 Synthetic-only payload boundary

The current D1 schema supports exactly one workspace data mode: `synthetic-plaintext-v1`. This is an intentional temporary pilot boundary, not an encryption format.

- A workspace row must explicitly declare `data_mode = 'synthetic-plaintext-v1'`.
- The Worker must require `PILOT_MODE === "synthetic"` and verify that workspace mode before processing any note operation.
- Note payloads are stored in columns named `synthetic_payload_json`, `synthetic_snapshot_json` and `synthetic_candidate_json`; these names deliberately do not imply encryption.
- The stored note payload has exactly this envelope: `{ "schemaVersion": 1, "protection": "synthetic-plaintext-v1", "title": string, "content": string }`.
- This mode is permitted only for fabricated, non-sensitive fixtures. It must never be used for real notes, secrets, credentials, personal data or business records.
- The Hub has no E2EE mode in this migration. A future E2EE release requires a separately reviewed migration and handlers that accept only ciphertext envelopes. Do not broaden the current SQL CHECK constraint in place or infer E2EE from a non-null key field.

### 2.4 Note projection

```ts
type UUID = string;
type IsoDateTime = string;

interface NoteSnapshot {
  id: UUID;
  workspaceId: UUID;
  title: string;
  content: string;
  version: number;                 // Hub version, starts at 1
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
  deletedAt: IsoDateTime | null;
  lastModifiedByDeviceId: UUID;
}
```

The local model additionally tracks `localRevision` and `serverVersion`. Those are client bookkeeping fields and are not accepted as authoritative Hub fields. In the current synthetic-only D1 mode, the projection is encoded in the explicit synthetic payload envelope above; this is plaintext test data, not ciphertext.

## 3. Discriminated operation contract

### 3.1 Wire types

```ts
type NoteOperationPayload =
  | {
      kind: "CREATE";
      note: { id: UUID; title: string; content: string };
    }
  | {
      kind: "UPDATE";
      changes: {
        title?: string;
        content?: string;
      };
    }
  | {
      kind: "DELETE";
      deletedAt: IsoDateTime;
    }
  | {
      kind: "RESTORE";
    };

interface SyncOperation {
  operationId: UUID;
  schemaVersion: 1;
  workspaceId: UUID;
  deviceId: UUID;
  entityType: "note";
  entityId: UUID;
  operation: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
  baseVersion: number | null;
  createdAt: IsoDateTime;
  payload: NoteOperationPayload;
}
```

### 3.2 Validation rules

- `CREATE`: `baseVersion` MUST be null; payload kind MUST be CREATE; `note.id` MUST equal `entityId`; title/content limits apply; note ID must not already exist in the workspace, including a tombstoned ID.
- `UPDATE`: `baseVersion` MUST be a positive integer; payload kind MUST be UPDATE; at least one of title/content must be present; unknown fields are rejected; an empty title after trimming is rejected.
- `DELETE`: `baseVersion` MUST be a positive integer; payload kind MUST be DELETE; deletedAt is client audit metadata only and is not used to order versions.
- `RESTORE`: `baseVersion` MUST be a positive integer; payload kind MUST be RESTORE.
- The top-level `operation` and `payload.kind` MUST match.
- A client must not create a new operation ID merely because a request timed out. It creates a new ID only for a new user mutation.
- Server validation errors do not mutate the note projection or Change Log.

### 3.3 Version behavior

- A successful CREATE creates version 1.
- A successful UPDATE, DELETE or RESTORE increments the note version by exactly one.
- A stale `baseVersion` never overwrites the current projection.
- DELETE is idempotent at the domain level only when the same operation ID is replayed. A separate delete against a changed version follows normal version checks.
- RESTORE is explicit and version-checked; it cannot implicitly win against a concurrent edit or delete.

## 4. Push contract

### Request

`POST /v1/sync/push`

```json
{
  "schemaVersion": 1,
  "workspaceId": "uuid",
  "operations": [
    {
      "operationId": "uuid",
      "schemaVersion": 1,
      "workspaceId": "uuid",
      "deviceId": "uuid",
      "entityType": "note",
      "entityId": "uuid",
      "operation": "CREATE",
      "baseVersion": null,
      "createdAt": "2026-11-18T03:04:05.123Z",
      "payload": {
        "kind": "CREATE",
        "note": {
          "id": "uuid",
          "title": "Pilot note",
          "content": "Synthetic test content only"
        }
      }
    }
  ]
}
```

### Response

HTTP 200 means the batch envelope was processed; it does NOT mean every operation was accepted.

```json
{
  "schemaVersion": 1,
  "results": [
    {
      "operationId": "uuid",
      "status": "accepted",
      "serverVersion": 1,
      "changeCursor": "opaque-cursor"
    }
  ]
}
```

Each result has exactly one status:

- `accepted`: operation was durably committed; includes `serverVersion` and `changeCursor`.
- `duplicate`: the same operation ID and same canonical request were previously processed; returns the original outcome and version.
- `conflict`: stale base version; includes a `conflict` object with the current Hub snapshot and preserved submitted candidate.
- `rejected`: operation is invalid or forbidden; includes a stable `error.code` and safe message. A rejected operation is not retried unchanged.

The Hub processes each operation with its own atomic transaction. A batch may contain a mixture of accepted, conflict, and rejected outcomes. The client must reconcile each result independently. If the response is lost, retry the same operation IDs and identical payloads.

### Idempotency rules

- The Hub stores the canonical request hash and final outcome for each `operationId`.
- Same ID + same canonical request returns the stored outcome.
- Same ID + different canonical request returns `409 IDEMPOTENCY_KEY_REUSE` and performs no mutation.
- The idempotency record and any accepted note projection + Change Log entry are committed atomically.
- Retention of idempotency records must be at least as long as the maximum supported offline period. For the Pilot, do not expire records automatically.

## 5. Pull contract

### Request

`GET /v1/sync/pull?cursor=<opaque>&limit=100`

- Omit cursor only for the initial full incremental stream position.
- The server scopes the cursor to the authenticated device and workspace.
- A cursor is opaque to the client; clients must not parse or synthesize it.
- `limit` is clamped to the server maximum and returned in response metadata.

### Response

```json
{
  "schemaVersion": 1,
  "changes": [
    {
      "cursor": "opaque-cursor-101",
      "changeId": "uuid",
      "operationId": "uuid",
      "workspaceId": "uuid",
      "entityType": "note",
      "entityId": "uuid",
      "operation": "CREATE",
      "serverVersion": 1,
      "changedAt": "2026-11-18T03:04:05.123Z",
      "snapshot": {
        "id": "uuid",
        "workspaceId": "uuid",
        "title": "Pilot note",
        "content": "Synthetic test content only",
        "version": 1,
        "createdAt": "2026-11-18T03:04:05.123Z",
        "updatedAt": "2026-11-18T03:04:05.123Z",
        "deletedAt": null,
        "lastModifiedByDeviceId": "uuid"
      }
    }
  ],
  "nextCursor": "opaque-cursor-101",
  "hasMore": false,
  "limit": 100
}
```

- Changes are returned in strictly increasing server sequence order.
- Each change's `cursor` is an opaque change identifier/cursor value. The page-level `nextCursor` is a separate opaque device/workspace position token used as the next request's `cursor`; clients MUST NOT assume it equals the final change's `cursor`.
- A note change includes the complete current note snapshot, including deletion state, not a partial patch. This simplifies idempotent local projection.
- The client applies all changes in the page and stores `nextCursor` in one IndexedDB transaction.
- Reapplying an already committed page is safe; a change with a version not newer than the local server version must not regress the projection.
- Pilot cursors and Change Log history do not expire automatically. The Hub must not run time-based cursor deletion or Change Log pruning in this Pilot.
- A continuation cursor is stable for the tuple (workspace, device, server sequence). Repeating the same Pull page position returns the same cursor token; the Hub enforces this with a unique D1 constraint. This makes request retries idempotent and prevents duplicate cursor rows for the same position.
- Cursor rows are retained durably for the Pilot. Storage therefore grows with distinct consumed positions per device; this is intentional until a separately reviewed retention/compaction protocol exists.
- An unknown, malformed or cross-device cursor is rejected; it must never be silently reset to sequence zero. The current API error is `410 CURSOR_EXPIRED` for compatibility, but in this no-expiry Pilot it means the client cursor is unusable, not that the Hub automatically expired it.
- The staged full snapshot resync protocol is specified in §5.2, and the synthetic D1 persistence plus client IndexedDB staging/atomic-activation scaffolds have been implemented and locally verified (see the implementation plan sections 37a and 37c). The protected Hub HTTP resync route and Sync Agent integration are not enabled, so end-to-end recovery is not yet available. Until those pieces are implemented and verified, the client must preserve its local data and surface a recoverable sync error rather than clearing the local copy or inventing a new cursor.

## 6. Conflict contract

A conflict record preserves:
- conflict ID and operation ID;
- note/workspace IDs;
- submitted operation and candidate payload;
- current Hub snapshot at detection time;
- expected base version and actual server version;
- originating device and timestamps.

Push conflict result example:

```json
{
  "operationId": "uuid",
  "status": "conflict",
  "conflict": {
    "conflictId": "uuid",
    "expectedBaseVersion": 5,
    "actualServerVersion": 6,
    "hubSnapshot": { "version": 6 },
    "submittedCandidate": {
      "operation": "UPDATE",
      "payload": {
        "kind": "UPDATE",
        "changes": { "content": "Machine 2 candidate" }
      }
    }
  }
}
```

Resolution is a new mutation, not an update to the old operation:
- Keep Hub: mark the conflict resolved with choice `KEEP_HUB`; no note mutation is required.
- Keep local candidate: create a new UPDATE against the current Hub version, using the preserved candidate content.
- Merge: create a new UPDATE against the current Hub version with user-edited merged content.
- The original candidate remains retained until resolution is durably recorded.
- A resolution API call is authenticated and version-checked. The exact endpoint is `POST /v1/sync/conflicts/{conflictId}/resolve`; request includes `choice`, optional `mergedContent`, and `expectedServerVersion`. If the Hub version changed again, return a new conflict and require the user to review again.

## 7. Device enrollment and request authentication

### 7.1 Key separation

Each device generates separate key pairs:
- Signing: ECDSA P-256 with SHA-256, private CryptoKey non-extractable where supported.
- Key agreement: ECDH P-256, separate private CryptoKey, used only for future workspace-key wrapping.
- Hub stores public keys and key algorithm/version metadata only.

Do not reuse one key pair for signing and key agreement. Browser CryptoKey persistence must be verified on both target Windows machines and supported browser versions before implementation.

### 7.2 Initial administrator bootstrap and second-device pairing

Proposed endpoints:
- `POST /v1/workspaces/bootstrap`: one-time initial administrator enrollment using an out-of-band bootstrap code; code is single-use, short-lived and stored hashed at the Hub.
- `POST /v1/devices/pairing-codes`: an approved administrator creates a short-lived, single-use pairing code.
- `POST /v1/devices/pair`: new device submits pairing code and its public signing/ECDH keys.
- `POST /v1/devices/approve`: an existing workspace administrator explicitly approves the pending device.
- `POST /v1/devices/revoke`: owner revokes a device.

Pairing code alone does not authorize a device. Pending device status cannot Push/Pull until approval by an already approved workspace administrator is committed. The first device bootstraps as the initial administrator; it approves the second Pilot machine, after which both approved Pilot machines have equal administrator rights. Either administrator may approve/revoke devices and initiate key rotation. The two-device Pilot has no two-person approval quorum; compromise of either administrator can alter workspace membership. Do not automatically grant administrator rights to future devices. Pairing codes and bootstrap codes are never written to logs.

Enrollment proof canonicalization and idempotency are defined by the Device Enrollment Protocol §5 and §17. The request idempotency hash is SHA-256 of the canonical proof string (capability represented by its digest; ECDSA signature excluded), not the serialized HTTP body, because ECDSA signatures are randomized. A successful Hub response must use the signed transport-receipt envelope in protocol §17.2. Bootstrap additionally carries a signed Enrollment Receipt v2; pair returns a signed pending response. A client must not mutate local enrollment state from unsigned response fields.

### 7.3 Challenge-bound request signature

Challenge endpoint: `POST /v1/devices/challenge`.

Request body:
```json
{
  "schemaVersion": 1,
  "deviceId": "uuid",
  "method": "POST",
  "pathAndQuery": "/v1/sync/push",
  "bodySha256": "lowercase-hex-sha256"
}
```

Response body:
```json
{
  "schemaVersion": 1,
  "challengeId": "uuid",
  "nonce": "base64url-random-nonce",
  "expiresAt": "2026-11-18T03:05:05.123Z"
}
```

The challenge is bound to the registered device, intended method, exact path/query and body hash. The endpoint is rate-limited and does not itself authorize the protected operation.

Protected request flow:
1. Client requests a short-lived challenge for a registered device and intended HTTP method/path/body hash.
2. Hub returns a random nonce, challenge ID and expiry.
3. Client signs the canonical request using the device signing private key.
4. Client sends the protected request with device ID, challenge ID, timestamp and signature.
5. Hub verifies device status, challenge binding, expiry, timestamp skew, signature and one-time challenge consumption before processing the request.

Canonical signing string (UTF-8, newline separated, no trailing newline):

```text
MYSTICOS-SHARED-NOTES-REQUEST-V1
<UPPERCASE_METHOD>
<PATH_AND_QUERY>
<TIMESTAMP_UNIX_SECONDS>
<CHALLENGE_ID>
<NONCE_BASE64URL>
<BODY_SHA256_HEX>
```

Use Web Crypto ECDSA P-256/SHA-256. The signature wire encoding is the 64-byte IEEE P1363 `r || s` form produced by Web Crypto, base64url encoded without padding. The Hub rejects reused challenges, mismatched method/path/body hashes and expired challenges. Canonicalization must be covered by cross-client/server test vectors before code is written.


### 7.3.1 Protected-request header and byte-binding contract

The protected Push/Pull request carries these required headers (header names are lowercase here; HTTP header names are case-insensitive):

| Header | Value |
|---|---|
| `X-MysticOS-Device-Id` | Registered device UUIDv4 |
| `X-MysticOS-Challenge-Id` | Issued challenge UUIDv4 |
| `X-MysticOS-Timestamp` | Positive Unix timestamp in whole seconds |
| `X-MysticOS-Nonce` | Challenge nonce, base64url without padding |
| `X-MysticOS-Signature` | 64-byte IEEE P1363 ECDSA signature, base64url without padding |

The Hub derives method and path/query from the actual incoming `Request`; it never accepts client-supplied method/path fields on the protected operation. It reads the actual raw request body with a strict 256 KiB maximum and computes SHA-256 over those exact bytes before JSON parsing. The digest must match the challenge binding and canonical signature. A body mismatch, altered query, wrong method, invalid signature, expired/replayed challenge or unapproved/revoked device fails authentication. Downstream handlers must parse the exact authenticated byte array returned by the guard and must not re-read or independently substitute the request body.

Push uses `Content-Type: application/json`. Pull has no request body and is authenticated against the SHA-256 of the empty byte sequence. Authentication failure returns `401 DEVICE_AUTH_REQUIRED`; an oversized body returns `413 REQUEST_TOO_LARGE`. Authentication infrastructure failure returns retryable `503 HUB_UNAVAILABLE`. No note processing may occur before successful authentication.

These header names and limits define the v1 protected-request wire contract. They do not enable any route or authorize deployment.

### 7.4 Revocation

Revocation takes effect at the Hub immediately after its transaction commits. Subsequent challenge issuance and protected requests for that device are denied. A previously authorized offline device may still possess cached local content; revocation cannot remotely erase content already downloaded or decrypted.

## 8. End-to-end encryption boundary

The normative key lifecycle, device-to-device DEK envelope, recovery, rotation, lost-device response and threat model are specified in [SHARED_NOTES_E2EE_KEY_LIFECYCLE.md](./SHARED_NOTES_E2EE_KEY_LIFECYCLE.md). This section summarizes the minimum content-encryption boundary; the companion document governs key lifecycle details.

The Pilot contract deliberately separates device authentication from content confidentiality.

Before real data:
- Encrypt note content and title client-side with AES-256-GCM using a workspace data-encryption key (DEK). The approved policy creates no Recovery Secret or recovery envelope; a new device can receive the DEK only from a surviving approved administrator.
- Use a fresh cryptographically random 96-bit nonce for every encryption; never reuse a nonce with the same key.
- Bind workspace ID, note ID, schema version and content field as authenticated additional data (AAD).
- Hub stores opaque ciphertext, nonce, algorithm/version metadata and non-sensitive routing fields only.
- Workspace DEK never reaches the Hub in plaintext.
- Wrap DEK for each approved device using ECDH P-256 + HKDF-SHA-256 and AES-256-GCM, with fresh salt/nonce and AAD bound to workspace, sender, recipient, key IDs and key epoch; follow the companion key-lifecycle contract.
- Both approved Pilot machines are administrators and either may initiate key rotation. Loss of one device requires revocation plus mandatory full re-encryption of all active notes and retained versions in scope under a new DEK. This cannot erase plaintext, old keys or ciphertext already copied by the lost device.
- No recovery mechanism or Hub key escrow is permitted by the approved policy. If all authorized device key stores are lost, encrypted data is permanently unrecoverable.
- Review metadata leakage: note IDs, sizes, timestamps, device IDs and change frequency may remain visible unless separately minimized.

The synthetic-data Pilot may exercise the synchronization flow without E2EE only if all fixtures are fabricated and non-sensitive. This exception does not relax the real-data release gate.

## 9. Error model

All error responses use:

```json
{
  "schemaVersion": 1,
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Request validation failed",
    "retryable": false,
    "requestId": "uuid",
    "details": []
  }
}
```

Stable initial codes:

| HTTP | Code | Retryable | Client behavior |
|---:|---|---|---|
| 400 | `VALIDATION_FAILED` | No | Show safe validation feedback; do not retry unchanged |
| 401 | `DEVICE_AUTH_REQUIRED` | No | Re-authenticate device / obtain new challenge |
| 403 | `DEVICE_REVOKED` | No | Stop sync and show revoked state |
| 403 | `DEVICE_NOT_APPROVED` | No | Wait for workspace administrator approval |
| 404 | `RESOURCE_NOT_FOUND` | No | Reconcile local state; do not loop |
| 409 | `IDEMPOTENCY_KEY_REUSE` | No | Treat as client integrity error; preserve local data |
| 409 | `WORKSPACE_VERSION_CONFLICT` | No | Preserve candidate and enter conflict flow |
| 410 | `CURSOR_EXPIRED` | No | Perform staged full resync |
| 413 | `REQUEST_TOO_LARGE` | No | Keep Outbox item; show size issue |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | No | Client contract/configuration error |
| 429 | `RATE_LIMITED` | Yes | Respect Retry-After and back off |
| 500 | `INTERNAL_ERROR` | Yes | Retry with same operation IDs |
| 502/503/504 | `HUB_UNAVAILABLE` | Yes | Keep local operation; retry with backoff |

Error messages must not contain note content, pairing codes, signatures, private keys or other secrets.

## 10. Client persistence and transaction rules

Local IndexedDB stores:
- `notes`: current local projection and local/server revision metadata.
- `outbox`: immutable operation envelope, canonical request hash, retry metadata and enqueue order.
- `inbox`: optional staged page/change records when needed for safe processing.
- `sync_meta`: per-workspace cursor, last successful sync and server contract version.
- `conflicts`: preserved Hub snapshot and submitted candidate.
- `tombstones`: deletion metadata needed to prevent resurrection.

Required atomic transactions:
1. Local mutation: update note projection + append Outbox operation.
2. Push acknowledgement: persist per-operation outcome + remove only the matching acknowledged Outbox record + update server version.
3. Pull page: apply all snapshots + persist next cursor.
4. Conflict receipt: preserve candidate and Hub snapshot + mark originating operation as conflicted.
5. Conflict resolution: persist resolution operation + Outbox entry atomically.

Do not hold an IndexedDB transaction open across network requests. Do not remove Outbox entries merely because a request was sent or timed out.

## 11. Retry, ordering and partial failure

- Push operations in enqueue order per note; independent notes may be batched.
- Do not send a later operation for a note while an earlier operation for that same note has an unresolved outcome.
- Use bounded exponential backoff with jitter for network, 429 and retryable 5xx errors.
- Respect `Retry-After`.
- Persist retry state so app restart does not reset operation identity.
- A partial Push response reconciles each operation independently.
- A missing result for a submitted operation is treated as unknown outcome; retain it and retry with the same ID.
- Pull and Push may run concurrently only if local transactions prevent projection regression. Simpler Pilot default: serialize Push and Pull per workspace.

## 12. Contract test vectors and acceptance gates

Before implementation, tests must cover:
- valid and invalid discriminated payloads for all four operations;
- same operation ID/same payload replay;
- same operation ID/different payload rejection;
- accepted Push with lost response and retry;
- partial batch results;
- stale base version conflict and preservation of candidate;
- Pull ordering, pagination, repeated page and cursor expiry recovery;
- atomic cursor + projection commit under simulated crash;
- challenge expiry, replay, wrong method/path/body hash, invalid signature and clock skew;
- pending device denied before administrator approval;
- revoked device denied after revocation;
- key algorithm/version mismatch;
- E2EE nonce uniqueness and AAD binding test vectors before real-data release;
- backup/restore with pending Outbox and cursor state.

The synthetic-only persistence implementation may proceed under the explicit synthetic data boundary above. Real-data or E2EE implementation remains blocked until a separate owner approval, reviewed migration, cryptographic implementation and security release gate are complete.


## 13. Approved security-policy decisions

The owner approved these decisions on 2026-11-18; the detailed rationale and limitations are in [SHARED_NOTES_E2EE_KEY_LIFECYCLE.md](./SHARED_NOTES_E2EE_KEY_LIFECYCLE.md):

1. **No recovery secret:** no recovery envelope, password-derived recovery key or Hub escrow. Loss of all authorized device key stores is permanent data loss.
2. **Both Pilot machines are administrators:** either approved machine may approve/revoke devices and initiate key rotation. The first machine bootstraps and approves the second. There is no two-person quorum; compromise of either administrator can alter workspace membership. Future third devices require a separate policy decision.
3. **Mandatory full rotation after device loss:** revoke the lost device, generate a new DEK, re-encrypt all active notes and retained versions in scope with fresh nonces, verify integrity and encrypted backup, then retire old epoch material. This cannot erase data already copied by the lost device.
4. **Metadata accepted:** Hub may see identifiers, ciphertext sizes, versions, timestamps, operation types and sync frequency; note title/content remain encrypted.

These decisions do not waive the independent security review or the separate explicit approval required before real-data synchronization.


### 5.1 HTTP adapter implementation status

The synthetic-only Worker adapter now mounts `POST /v1/sync/push` and `GET /v1/sync/pull` behind independent opt-in flags `PUSH_ENDPOINT_ENABLED=true` and `PULL_ENDPOINT_ENABLED=true`; both also require `CHALLENGE_ENDPOINT_ENABLED=true` and `PILOT_MODE=synthetic`. The flags are not configured in `wrangler.toml`; therefore both routes remain disabled by default. Challenge issuance retains its separate gate.

The adapter authenticates the exact request before parsing or processing notes. Push returns the persisted per-operation outcomes. Pull returns `limit` as the effective page size after clamping (maximum 200). This implementation status does not enable deployment, CORS, production abuse controls, pairing, E2EE, or real-data synchronization.


### 5.2 Staged full snapshot resync protocol (synthetic Pilot)

A full resync is a recovery path for a client whose incremental Pull cursor cannot be used. It must never clear or overwrite the only local copy of a note.

#### Start

`POST /v1/sync/resync` is a protected, signed request with JSON body:

```json
{ "schemaVersion": 1, "requestId": "uuid-v4" }
```

The client generates and durably stores `requestId` before sending. Retries reuse the same ID. The Hub scopes it to the authenticated workspace and device; replay returns the same snapshot session rather than creating a second logical session.

The Hub creates an immutable snapshot of every current note projection in that workspace, including soft-deleted notes/tombstones, and records the Change Log high-water sequence in the same D1 transaction. It returns:
- `snapshotId`: opaque snapshot session identifier;
- `snapshotSequence`: Change Log high-water sequence captured with the snapshot;
- `itemCount`: exact number of note snapshots, including tombstones;
- `pageCursor`: opaque cursor for the first snapshot page;
- `resumePullCursor`: normal device-bound Pull cursor at `snapshotSequence`.

Snapshot items include complete note state and server version. Images remain local-only and are not part of the Hub snapshot.

#### Read pages

`GET /v1/sync/resync?cursor=<opaque>&limit=<1..200>` is a protected, signed request with no body. Each cursor is bound to the snapshot, workspace and device. Page order is deterministic by note ID. Repeating a page request returns the same items and next cursor. Snapshot rows and page cursors are immutable and retained for the synthetic Pilot; no automatic expiry or deletion is currently specified.

Each response contains `schemaVersion`, `snapshotId`, `snapshotSequence`, `items`, `nextCursor`, `hasMore`, `itemCount`, and `resumePullCursor`. The last page has `hasMore=false`. The client must verify the received count equals `itemCount`, reject duplicate note IDs or malformed/version-inconsistent snapshots, and not activate a partial snapshot.

#### Client staging and atomic activation

The client stores received items in a separate staging namespace keyed by `snapshotId`; each page's items and next page cursor are committed in one IndexedDB transaction. The existing local `notes` store, image Blobs, Outbox, unresolved conflicts and local-only notes are never cleared by resync.

After all pages pass validation and the exact item count is confirmed, the client atomically changes the active remote-snapshot pointer and sets the incremental Pull cursor to `resumePullCursor` in one IndexedDB transaction. The remote snapshot is a server baseline, not a replacement for the user's editable local-note store. Pending local operations remain intact and are reconciled separately by the Sync Agent. Subsequent incremental Pull starts after `snapshotSequence`, so Hub changes committed during page download are not missed.

An interrupted resync resumes from its last committed page cursor. A failed or abandoned staging snapshot remains inactive; it must not alter the active remote baseline or local notes. Cleanup of abandoned staging data is a separate bounded maintenance operation and may only delete inactive staging namespaces.

#### Failure and security

Unknown, malformed, cross-device or unusable snapshot cursors fail closed with a non-retryable resync error and an instruction to start a new staged snapshot. The client must preserve all local data and Outbox entries. Do not silently reset the ordinary Pull cursor to sequence zero.

The protocol is synthetic-only in this Pilot. It does not imply E2EE, production retention controls, deployment, or permission to synchronize real data. Endpoint activation remains separately gated. Snapshot sessions and items increase D1 storage; retention/cleanup policy must be reviewed before production.


### 5.3 Inbox application boundary and local-note reconciliation

The active remote snapshot and incremental Pull stream are a **remote baseline**, not permission to replace the editable local `notes` store. The client MUST keep remote Inbox application separate from local-note reconciliation.

#### Remote projection

- The completed resync snapshot remains immutable in its `snapshotId` staging namespace. The active pointer selects which snapshot is the current remote baseline.
- Incremental Pull changes are complete note snapshots. Store them as per-note overrides scoped to the active `snapshotId` (proposed IndexedDB store: `remoteProjectionOverrides`, key `[snapshotId, noteId]`). The effective remote projection is the active snapshot item overlaid by its newest incremental override.
- A new resync activation switches the active snapshot pointer and watermark cursor atomically. Overrides from older snapshot generations become inactive; they are not mixed into the new generation.
- Apply one Pull page's validated overrides, an idempotent page receipt, and the next Pull cursor in the **same IndexedDB readwrite transaction**. The receipt is keyed by active snapshot ID + request cursor and fingerprints the complete response. An identical replay is a no-op; a changed replay is an integrity error. A non-replay request cursor must equal the currently committed cursor.
- Within a page, process changes in server sequence order. For a note, retain the highest server version. A lower version must never regress the remote projection; equal version with different canonical snapshot data is an integrity error. Validate workspace, note ID, version and tombstone fields before writing.
- A remote tombstone is retained as a versioned remote state; it is not a physical deletion.

#### Local-note protection

- Inbox application MUST NOT write to, clear, or delete from the existing editable `notes` store.
- Images and their Blob data remain local-only. Any later reconciliation of a remote text snapshot into an existing local note must preserve the existing `images` array exactly.
- A local note with no durable workspace/server association is local-only. Do not infer association merely because its note ID happens to match a remote ID. Existing v3 notes have no workspace binding or server version, so they remain local-only until the user explicitly associates them through a separately reviewed workflow.
- A local-only note is never silently uploaded, overwritten or deleted by Pull/resync.
- A remote note not yet represented locally may be offered for a later import/reconciliation step; Inbox alone does not create or mutate an editable local note.
- A remote-bound local note may be reconciled from the remote projection only when it has no pending Outbox operation and no unresolved conflict. That reconciliation must atomically update the local text/deletion state and its server-version metadata while preserving local images.
- If a remote update/tombstone arrives while the local note has a pending Outbox operation or unresolved conflict, preserve the local candidate and remote snapshot separately and create/retain a conflict requiring explicit resolution. Never use Last Write Wins or silently rebase a candidate.
- Absence from a complete remote snapshot is not authority to delete a local note. Preserve it and surface an integrity/reconciliation issue if it was previously marked remote-bound; the Pilot has no physical Hub purge operation.

#### Prerequisites before editable-note merge

The current v3 local database has only the editable `notes` store and resync staging/metadata stores; the current `SharedNote` model has no workspace binding, local revision, server version or sync status, and no Outbox/Inbox/conflict repositories are implemented. Therefore the current resync implementation is limited to staging and activating a remote baseline. Do not implement automatic local-note merge until durable note association, atomic local mutation + Outbox, per-operation Push acknowledgement, conflict persistence and the remote Inbox transaction have been implemented and tested.

The proposed remote projection override and Inbox receipt stores require a versioned IndexedDB migration. They are client-side synthetic Pilot data only; this contract does not enable a Hub route, deployment, E2EE or real-data synchronization.


### 5.4 Explicit local association and durable Outbox boundary

The client MUST keep pre-existing notes local-only unless the user explicitly links a note to a workspace. Matching a local note ID to a remote note ID is never sufficient evidence of association. Existing notes discovered during migration receive no workspace association and no Outbox records.

Client IndexedDB adds two stores in a versioned migration:
- `noteSyncMetadata`, keyed by `noteId`, containing explicit `workspaceId`, `remoteNoteId` (equal to the local UUID for an explicitly created remote note), `serverVersion` (null until CREATE is accepted), and the next local mutation sequence.
- `syncOutbox`, keyed by `operationId`, containing the immutable operation draft, note/workspace identity, local sequence, base version, payload, creation time and local delivery state. The local draft omits `deviceId`; the authenticated device ID is bound only when a future Push adapter constructs the wire operation.

Explicit association is a user action. In one readwrite transaction spanning `notes`, `noteSyncMetadata` and `syncOutbox`, the client verifies the note is currently unassociated, records the workspace association and appends one CREATE draft whose entity/note ID is the existing local note UUID. The CREATE payload contains only title and text content; local image Blobs never enter the Outbox.

For an associated note, each logical title/content/create/delete/restore mutation writes the updated note and its Outbox draft in the same IndexedDB transaction. Image-only changes remain local-only and do not enqueue a remote operation. If the transaction aborts, neither the note mutation nor its Outbox draft may survive.

Pending operations are ordered per note by a monotonically increasing local sequence. The first operation uses the known server version (or null for CREATE); each subsequent operation's base version is the preceding expected server version. A future Push worker MUST send operations for a note in sequence order and MUST NOT send a later operation while an earlier operation has no durable terminal Hub outcome. A conflict/rejection blocks later operations for that note until explicit resolution. Operation IDs and payloads are immutable once created; retries reuse the exact operation ID and payload.

The Outbox is not deleted when a request is sent or times out. A future result handler must atomically persist the durable per-operation Hub outcome and update the note's server version/association before removing or terminally marking the corresponding Outbox item. Accepted and duplicate results advance the server version; conflict and rejected results remain preserved for user resolution and block later operations.

No Outbox item is sent by this change. No device ID, key, challenge, network adapter, Sync Agent, endpoint activation, Hub deployment or real-data path is added by this contract section.


### 5.5 Reconciliation planner safety contract

A future client reconciliation planner MUST be a pure, deterministic decision function over the editable local note, explicit workspace association metadata, acknowledged server baseline, ordered Outbox state, current Inbox projection and unresolved conflict state. It MUST NOT write IndexedDB, send requests, delete data or silently merge candidates.

Before any automatic remote fast-forward is implemented, local sync metadata MUST retain the last acknowledged server title/content baseline as well as its server version. A matching version without a matching baseline is insufficient evidence that local text is clean. Image Blobs remain outside the remote baseline and MUST be preserved by every later fast-forward.

Permitted decisions are LOCAL_ONLY, REMOTE_UNBOUND, NO_CHANGE, FAST_FORWARD, LOCAL_PENDING, CONFLICT_REQUIRED, REMOTE_TOMBSTONE and REMOTE_MISSING. FAST_FORWARD is permitted only when the remote version is newer, local text exactly matches the acknowledged baseline, there are no non-terminal Outbox operations and no unresolved conflict. A local pending operation, divergent local text, version regression, equal-version/different-content state or unresolved conflict MUST preserve both candidates and block later operations for that note.

A remote tombstone or absence from a completed snapshot MUST NOT physically delete the editable local note. A tombstone with local pending/divergent changes requires explicit conflict resolution. An unbound remote projection MUST NOT create or overwrite an editable note automatically.

When implemented, fast-forward application MUST atomically update editable title/content, acknowledged baseline/version and Inbox generation while preserving images. Conflict persistence MUST atomically preserve local candidate, remote candidate, reason and server version. Push acknowledgement handling MUST atomically record accepted/duplicate outcomes, advance the acknowledged baseline/version and retire only the exact terminal Outbox operation; conflict/rejected outcomes remain durable. No Last Write Wins, silent rebase or automatic conflict resolution is allowed.

This section specifies future client behavior only. It does not enable a sender, Sync Agent, endpoint, deployment or real-data synchronization.


### 5.6 Local conflict persistence boundary

The client IndexedDB conflict repository is local-only. Each unresolved conflict preserves the local text/deleted-state candidate and remote note snapshot separately, plus workspace/note identity, reason, acknowledged and remote server versions, local sequence, blocking operation IDs and a deterministic retry fingerprint. Local image Blobs remain solely in the editable local note and MUST NOT be copied into conflict payloads.

Conflict creation and the associated `noteSyncMetadata.unresolvedConflictId` marker MUST commit in one IndexedDB transaction. An identical retry is idempotent. A retry with changed candidates MUST fail without overwriting the existing unresolved record. At most one unresolved conflict may exist per workspace/note; resolved historical records may be retained.

While the unresolved marker exists, the planner MUST block fast-forward and future Push for that note. This phase exposes no resolution action, merge writer, Outbox retirement or network transmission. Conflict resolution requires a later explicit workflow and must not be inferred from the presence of a record.


### 5.7 Explicit local conflict resolution

Conflict resolution is a user-confirmed local IndexedDB workflow. It supports three choices:

1. **KEEP_LOCAL:** retain the local candidate and create a fresh operation sequence based on the preserved remote server version.
2. **ACCEPT_REMOTE:** replace only local title/content/deleted state with the remote snapshot, advance the acknowledged baseline/version, and create no new operation.
3. **MANUAL_MERGE:** use the user-edited title/content while retaining the local candidate's deleted/active state, then create the required operation sequence against the remote version.

The operation planner must account for tombstones. If the remote note is deleted and the selected result is active, enqueue RESTORE before any UPDATE. If the selected result remains deleted but differs in text from a remote tombstone, enqueue RESTORE, UPDATE, then DELETE. If the remote note is active and the selected result is deleted, enqueue UPDATE first when text differs, then DELETE. Each generated operation receives a fresh UUID, monotonically increasing local sequence and base version starting at the remote version; every subsequent operation expects the version produced by its predecessor.

Resolution is one IndexedDB readwrite transaction spanning the editable note, conflict record, note sync metadata, Outbox, and Outbox supersession ledger. It updates the local note while preserving its image Blob array, stores the remote snapshot as the acknowledged baseline, clears the unresolved marker, marks the conflict resolved with an audit record, supersedes exactly the blocking operation IDs, and appends any fresh operations. Existing Outbox records are immutable and are not deleted. The separate syncOutboxSupersessions store records which old drafts are replaced; a future sender must use the eligible-Outbox query and must never send superseded drafts. While a conflict is unresolved, text/delete/restore mutations and future-send eligibility are blocked; local image-only changes remain local.

The transaction fails closed if the local candidate changed after conflict capture, the association/marker differs, or the active Outbox IDs no longer exactly match the conflict's blocking operation IDs. Replaying resolution after the conflict is resolved is rejected. No HTTP request is made by this workflow. A future Push acknowledgement still must durably advance the server baseline and retire only the exact newly acknowledged operation.

This is local Pilot behavior only. It does not enable Sync Agent, network transmission, Hub endpoint flags, deployment, E2EE or real-data synchronization.


### 5.8 Client Push acknowledgement transaction

The client accepts only `accepted` and `duplicate` outcomes as durable acknowledgements. `conflict` and `rejected` are not Outbox acknowledgements and must be handled by the conflict/rejection workflow; an unknown or missing result remains pending.

For each note, only its earliest non-superseded Outbox operation may be acknowledged. A client batch may acknowledge at most one operation per note, allowing independent notes to progress concurrently while preserving per-note base-version order. The client verifies the operation/workspace association, absence of an unresolved conflict, expected base version, and expected next server version (CREATE → v1; otherwise baseVersion + 1).

In one IndexedDB readwrite transaction, the client applies the acknowledged operation to the acknowledged text/deleted-state baseline, advances serverVersion, deletes only that exact Outbox operation, and inserts a durable receipt keyed by operationId. The editable local note and image Blobs are not overwritten. An identical response replay is a no-op; a changed response for the same operationId is rejected. Acknowledgement receipts are retained without automatic expiry for the Pilot. If the transaction fails, the Outbox operation remains pending and the same operationId is retried.

This repository is a local persistence boundary only. It does not perform HTTP, signing, retry scheduling, or start a Sync Agent.


### 7.5 Local device signing-key persistence boundary

The browser client stores its ECDSA P-256 request-signing private `CryptoKey` in the shared MysticOS IndexedDB database using structured clone. The private key MUST be generated non-extractable and MUST never be exported or serialized into JSON, logs, application storage, or Hub requests. The public JWK is exportable and is the only key representation intended for device registration. Signing uses Web Crypto directly from the stored private `CryptoKey` and emits the 64-byte IEEE P1363 signature required by §7.3.

The local repository is not device enrollment, key recovery, pairing, revocation, or E2EE. It stores one local signing key only; it does not generate or store the separate ECDH key or workspace DEK. Browser structured-clone persistence has to pass on each supported target browser. A lost browser profile/key store cannot reconstruct this private key; device re-enrollment is a separate authenticated workflow. Non-extractability prevents key export through Web Crypto but does not protect against a compromised/unlocked browser process that can invoke the key.

No key is sent anywhere by this repository, and no network request or Sync Agent is started.

## 12. Normative device enrollment and pairing protocol

The detailed v1 two-device enrollment protocol is defined in [SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md](./SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md). That document is normative for bootstrap, pairing, public-key proof-of-possession, fingerprint comparison, approval, state transitions, idempotent retries, D1 persistence additions and endpoint contracts.

Key contract points:
- The first device is initialized through a one-time out-of-band bootstrap capability; the Hub creates the single workspace and first approved administrator atomically.
- The joining device submits separate ECDSA signing and ECDH public keys, proves possession of the signing private key, and enters `pending`. Pending devices cannot request challenges or use Push/Pull.
- The approving administrator manually compares the full device fingerprint shown on both machines, then submits an authenticated approval bound to the exact fingerprint. Pair-code possession never auto-approves a device.
- Pairing codes are 32-byte random values generated locally by the approving admin, sent only over TLS, and stored at the Hub as SHA-256 hashes. A pairing session has a 10-minute lifetime and is single-use. The Hub-generated pairing nonce and request ID bind the proof-of-possession message.
- The Pilot permits at most two simultaneously approved devices. Both are equal admins after second-device approval; third-device enrollment is blocked until a separate owner policy decision.
- Enrollment retries reuse the same request ID and canonical proof digest. ECDSA signatures may differ across retries; same ID plus same canonical digest returns the original result, while changed canonical fields or capability hash are rejected. Revoked device IDs are terminal and are never reactivated.
- Bootstrap/pairing codes, signatures, private keys and plaintext note content must never enter logs.

The protocol remains design-only until the ECDH key repository, canonical proof test vectors, local identity state migration, numbered D1 migration, D1 concurrency tests, edge/IP abuse controls, fingerprint UI and focused security review are complete. No enrollment endpoint is enabled by this contract. The existing Worker challenge and Push/Pull flags remain disabled; synthetic-only restrictions remain in force.

## 13. Local Device Identity schema v2

The client-side IndexedDB `deviceKeys/local-device-identity` record uses schema version 2:

```ts
interface LocalDeviceIdentityV2 {
  localDeviceId: string;       // stable local installation UUID; never a Hub device ID
  signingKeyId: string;        // ECDSA P-256 request-signing key
  ecdhKeyId: string;           // independent ECDH P-256 key-agreement key
  enrollmentState: "unpaired" | "pending" | "approved" | "revoked";
  hubDeviceId: string | null;  // null only while unpaired
  workspaceId: string | null; // null only while unpaired
  createdAt: string;
  updatedAt: string;
  schemaVersion: 2;
}
```

The v1-to-v2 record migration preserves `localDeviceId`, `signingKeyId` and `createdAt`; it binds the already-persisted ECDH key ID and initializes `enrollmentState="unpaired"`, `hubDeviceId=null` and `workspaceId=null`. It fails closed if the signing key is missing/mismatched, the legacy record is malformed, or ECDH key creation/persistence fails. The IndexedDB database version and object-store layout do not change.

Allowed local metadata transitions:
- `unpaired → pending`: a future enrollment coordinator records a Hub-issued pending device/workspace mapping.
- `pending → approved`: only after a future coordinator verifies the Hub approval response.
- `pending → unpaired`: cancellation, rejection or expiry; local keys and local installation ID are retained.
- `approved → revoked`: after a verified Hub revocation response; revoked is terminal for this identity.

This record is a local UI/cache state, not proof of authorization. A client must not enable protected sync solely because the cached state says `approved`; the Worker independently verifies device signatures, active device state and workspace authorization on every request. The current repository transition methods do not verify Hub signatures themselves and are not an authentication boundary. No enrollment HTTP endpoint is enabled by this schema.
