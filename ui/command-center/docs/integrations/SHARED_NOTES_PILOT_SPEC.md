# MysticOS Ghi Chú Chung Pilot — Technical Specification

- Status: Approved scope / implementation not started
- Date: 2026-11-18
- Target branch: `main`
- Scope: documentation and design only; no application code, infrastructure, secrets, or deployment changes

## 1. Purpose and approved decisions

MysticOS Ghi Chú Chung is a new, independent Local-first module that gives Machine 1 and Machine 2 access to one shared notes workspace. Each machine remains usable while the other machine or the network is unavailable. Synchronization occurs asynchronously through a cloud intermediary.

Approved product decisions:

| Area | Decision |
|---|---|
| Workspace | One Shared Workspace |
| Editor | Plain text |
| Deletion | Soft delete with restore |
| Local persistence | IndexedDB on each machine |
| Sync topology | Each machine synchronizes independently with a Cloud Sync Hub |
| Candidate Hub | Cloudflare Workers + D1 |
| Initial endpoint | workers.dev; no custom domain required |
| Attachments | Out of scope |
| Pilot content | Synthetic test data only |

The module is independent of Excel Center, Knowledge, Council Work, Founder Auth, Zalo Auth, and operational business data.

## 2. Non-goals

The Pilot does not include rich text, Markdown rendering, attachments, real-time co-editing, AI processing, public sharing, multiple workspaces, per-note ACLs, business/operational records, or migration of existing notes from other modules.

The Pilot does not deploy or provision Cloudflare resources. It does not introduce a dependency on either machine being online.

## 3. Architecture

### 3.1 Topology

- Machine 1: UI, IndexedDB, local repository, Outbox, Inbox, Sync Agent.
- Machine 2: same independent client-side components.
- Cloud Sync Hub: device authorization, Push/Pull API, durable change log, current server projection, conflict records.

There is no direct Machine 1-to-Machine 2 connection and no shared SQLite file. Both clients communicate with the Hub over HTTPS. Hub unavailability must not block local reads or writes.

### 3.2 Local-first guarantees

1. A note mutation and its Outbox operation are committed in one IndexedDB transaction.
2. A Pull page is applied and its cursor advanced in one IndexedDB transaction.
3. An Outbox operation is removed only after the Hub has durably acknowledged that operation.
4. Retry reuses the same operation ID.
5. Network availability never implies synchronization success; only a durable Hub acknowledgement can produce the Synced state.
6. Local data remains available if the Hub is unavailable.

### 3.3 Data flow

1. User creates or edits a note.
2. Client persists the note and enqueues an operation atomically.
3. Sync Agent Pushes pending operations when online.
4. Hub authenticates the device, enforces idempotency and version checks, then records accepted changes and Change Log entries transactionally.
5. Client Pulls changes using a monotonic cursor.
6. Client applies the page and persists the new cursor atomically.
7. Any stale-base write is returned as a conflict; it is not silently overwritten.

## 4. Functional requirements

### 4.1 Notes

- Create, read, edit title, edit plain-text content, search title/content.
- Save locally automatically.
- Show active and deleted notes separately.
- Soft-delete and restore notes.
- No rich-text formatting, HTML rendering, attachments, or live co-editing.

### 4.2 One Shared Workspace

- Exactly one logical workspace in the Pilot.
- Both paired devices belong to that workspace.
- No workspace creation UI and no per-note permission model.
- Device membership and revocation are enforced at workspace scope.

### 4.3 Soft delete and restore

- DELETE sets `deletedAt`, emits a DELETE operation, and creates a tombstone.
- Deleted notes are hidden from the active list and visible in a Deleted area.
- RESTORE clears `deletedAt` and emits a RESTORE operation.
- No physical purge or automatic tombstone expiry in the Pilot.
- A concurrent edit against a deleted version is a conflict; the system must not silently resurrect or discard content.
- Restore is an explicit user action and must be version-checked like other mutations.

## 5. Data contracts

### 5.1 SharedNote

```ts
type NoteId = string;
type WorkspaceId = string;
type DeviceId = string;
type OperationId = string;

interface SharedNote {
  id: NoteId;
  workspaceId: WorkspaceId;
  title: string;
  content: string;
  localRevision: number;
  serverVersion: number | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  lastModifiedByDeviceId: DeviceId;
}
```

`localRevision` is local-only revision tracking. `serverVersion` is the last Hub-acknowledged version. Timestamps are for display/audit and must not determine conflict winners.

### 5.2 SyncOperation

```ts
type NoteOperation = "CREATE" | "UPDATE" | "DELETE" | "RESTORE";

interface SyncOperation {
  operationId: OperationId;
  workspaceId: WorkspaceId;
  deviceId: DeviceId;
  entityType: "note";
  entityId: NoteId;
  operation: NoteOperation;
  baseVersion: number | null;
  schemaVersion: number;
  payload: unknown;
  createdAt: string;
}
```

The wire payload is a validated discriminated union for CREATE, UPDATE, DELETE and RESTORE. Exact fields, validation rules, version behavior and retry semantics are normative in [SHARED_NOTES_API_CONTRACT.md](./SHARED_NOTES_API_CONTRACT.md). The same operation ID must be reused for every retry of the same logical mutation.

### 5.3 Local IndexedDB stores

| Store | Responsibility |
|---|---|
| `notes` | Current local note projection |
| `outbox` | Pending local operations |
| `inbox` | Received changes awaiting/applying |
| `sync_meta` | Cursor and sync metadata |
| `conflicts` | Unresolved conflict versions and metadata |
| `tombstones` | Deleted-note markers |

Schema migrations must be explicit and versioned. Transaction boundaries must be tested, including interrupted writes and application restart.

### 5.4 Hub D1 tables

Proposed tables:

- `workspaces`
- `devices`
- `device_pairing_codes`
- `notes` (current server projection)
- `sync_operations` (idempotency and operation outcomes)
- `change_log` (durable Pull source)
- `device_cursors`
- `conflicts`
- `revocations`

The Change Log is the durable distribution source. Cloudflare Queues must not be treated as the long-term source of truth for devices that may remain offline for extended periods.

## 6. Synchronization protocol

### 6.1 Push

For each operation, the Hub must:
- authenticate the device and verify workspace membership;
- validate request schema, size and rate limits;
- check idempotency by `operationId`;
- compare `baseVersion` with the current server version;
- atomically persist accepted operation, updated projection and Change Log record;
- return a per-operation outcome, including accepted version or conflict details.

A duplicate operation ID with the same logical request returns the original outcome. Reuse of an operation ID with different content must be rejected.

### 6.2 Pull

- Pull is cursor-based and paginated.
- The response includes ordered changes and a next cursor.
- The client commits applied changes and next cursor in one local transaction.
- Replaying a page must be safe and must not duplicate logical notes or operations.
- Cursor advancement must never occur before the corresponding data is committed.

### 6.3 Conflict policy

No Last Write Wins and no timestamp-based winner selection.

Example: both clients start from server version 5. Machine 1's update is accepted as version 6. Machine 2 submits an update with baseVersion 5. The Hub preserves Machine 2's submitted content as a conflict and does not overwrite version 6.

Resolution choices:
1. Keep Hub version.
2. Keep the conflicting local version as the current note.
3. Create a new note containing user-merged content.

Conflict resolution is itself a new version-checked operation. Original conflict content remains available until resolution is committed.

## 7. Device identity and security

### 7.1 Device identity

- Each device has a unique device ID and its own public/private key pair.
- Generate keys using Web Crypto API.
- Persist a non-extractable private CryptoKey in IndexedDB where supported.
- Hub stores the public key.
- Each protected request proves possession of the device key through a challenge/signature protocol.
- No API secret is embedded in browser/frontend code.

### 7.2 Pairing and revocation

- First device is explicitly approved as workspace owner.
- Second device pairing uses a short-lived, single-use code.
- Store only a hash of the pairing code at the Hub.
- Require approval by the first workspace administrator before the second device joins; after enrollment, both approved Pilot machines have equal administrator rights.
- Revoked devices must be denied future sync requests.
- Revocation cannot erase content already downloaded and decrypted by a previously authorized device.

Device authentication is separate from Founder Auth and Zalo Auth. Existing Founder/Zalo sessions must not be reused as Hub credentials and Hub device membership must not grant Founder or operational capabilities.

### 7.3 Encryption release gate

D1 is not, by itself, end-to-end encrypted storage.

Pilot testing must use synthetic, non-sensitive notes only. Before real personal, business, or operational data is permitted, implement and review:
- AES-256-GCM end-to-end encryption;
- a workspace encryption key never transmitted to the Hub;
- approved device-to-device key distribution;
- key rotation and recovery/lost-device policy;
- safe handling of plaintext in logs, diagnostics, backups and browser storage.

E2EE and a security review are mandatory release gates for real data, not optional future enhancements.

## 8. Proposed API

| Method and path | Purpose |
|---|---|
| `POST /v1/devices/pair` | Pair a device |
| `POST /v1/devices/challenge` | Issue/verify device challenge |
| `POST /v1/devices/revoke` | Revoke a device |
| `POST /v1/sync/push` | Submit operations |
| `GET /v1/sync/pull?cursor=...&limit=...` | Fetch changes |
| `GET /v1/sync/status` | Device/workspace sync status |
| `GET /v1/health` | Hub health check |

All endpoints require HTTPS. Protected endpoints require device authentication, schema validation, rate/size limits, replay protection, and privacy-safe logging. Exact request/response schemas and signature canonicalization must be finalized in the API Contract before implementation.

## 9. UX states

The UI must distinguish:
- Local Saved
- Pending
- Syncing
- Synced
- Offline
- Conflict
- Device Revoked

The UI must never display Synced merely because the browser has network access.

## 10. Scope exclusions and release restrictions

- No Excel Center or Knowledge integration.
- No Founder Auth or Zalo Auth reuse.
- No operational business data.
- No attachments, AI, multi-workspace or live co-editing.
- Synthetic test data only until E2EE and security review are complete.
- No Cloudflare deployment or production configuration is authorized by this specification.

## 11. Acceptance criteria

- Machine 1 remains usable while Machine 2 is off, and vice versa.
- Both machines can independently create/edit notes offline.
- Local changes survive application restart.
- Hub outage does not block local reads/writes.
- Outbox survives interruption and retries without duplicate operations.
- Pull pagination and cursor recovery do not lose changes.
- Concurrent edits preserve both versions and require user resolution.
- Delete/restore and tombstones synchronize correctly.
- Revoked devices cannot continue syncing.
- Backup/restore is tested.
- Pilot contains only synthetic data.
- No real-data release before E2EE and security review.

## 12. Open design items before implementation

1. Finalize exact payload schemas and API error/result codes.
2. Finalize device challenge/signature canonicalization and key lifecycle.
3. Finalize local backup/export and restore format.
4. Trace the active MysticOS scene/navigation path before choosing the module entry point.
5. Define Hub retention, operational monitoring and recovery procedures.


## 13. Visual design and motion requirements

Giao diện Ghi Chú Chung should feel native to MysticOS while remaining calm, readable and efficient for frequent writing.

### 13.1 Visual direction
- Use MysticOS design tokens and existing theme primitives where available; do not introduce an unrelated visual language.
- Present the module as a full-screen overlay with a refined translucent/depth treatment, subtle borders and restrained ambient lighting.
- Keep the note list, plain-text editor and sync status visually distinct.
- Prioritize text contrast, editor readability, clear focus states and compact information hierarchy.
- Avoid decorative effects behind the editable text that reduce legibility.

### 13.2 Motion
- Opening: short fade-in combined with a small scale/translate transition.
- Closing: matching fade/scale transition, without delaying the close action.
- Note selection: subtle highlight transition.
- Saving: quiet status transition or small indicator; never interrupt typing.
- Sync: restrained progress indicator; no flashing, pulsing alarm or distracting continuous animation.
- Conflict: clear but calm visual emphasis; do not use motion as the only indication of conflict.
- Deleted/restored notes: short opacity/position transition, with reduced-motion fallback.

### 13.3 Accessibility and performance
- Respect `prefers-reduced-motion`; replace movement with minimal or no transition.
- Keep primary transitions short (approximately 140–220 ms); avoid long cinematic sequences.
- Animate opacity and transform where possible; avoid repeated layout/size animation.
- Do not animate the text caret, editor content, or every keystroke.
- All controls must remain keyboard accessible and expose visible focus.
- Motion must not block pointer interaction, screen-reader status updates, or close/escape behavior.
- Provide a static fallback if animation support is unavailable.


## 14. Detailed API and data contract

The companion [API and Data Contract](./SHARED_NOTES_API_CONTRACT.md) defines the normative wire payloads, validation, Push/Pull behavior, idempotency, conflict resolution, error codes, device challenge signatures, E2EE boundary and client transaction rules. Where this companion contract is more specific than the summary in this document, implementation must follow the companion contract. Both documents remain design artifacts and do not authorize source-code changes or deployment.


## 15. E2EE key lifecycle and threat model

The companion [E2EE Key Lifecycle and Threat Model](./SHARED_NOTES_E2EE_KEY_LIFECYCLE.md) defines the proposed workspace key hierarchy, device enrollment and DEK envelope creation, recovery, rotation, lost-device response, browser storage risks, metadata leakage and real-data release gates. The [API and Data Contract](./SHARED_NOTES_API_CONTRACT.md) defines the wire-level encryption boundary. These documents are design proposals; no real data may be sent to the Hub until the security gates and explicit approval by the workspace administrators are complete.


## 16. Approved security decisions (2026-11-18)

The owner approved the following E2EE policy for the design:

- **No recovery secret or recovery envelope.** If all authorized device key stores are lost, encrypted notes are permanently unrecoverable. No Hub escrow or hidden recovery route is allowed.
- **Both approved Pilot machines are administrators.** Either may approve/revoke devices and initiate key rotation. The first device bootstraps and approves the second; future third devices require a separate policy decision. There is no two-person approval quorum, so compromise of either administrator can change workspace membership.
- **Device loss triggers mandatory full key rotation and re-encryption** of all active notes and retained versions in scope. This cannot erase plaintext, keys or ciphertext already copied by the lost device.
- **Operational metadata exposure is accepted:** the Hub may see identifiers, ciphertext sizes, server versions, timestamps, operation types and sync frequency, but not plaintext note titles or content.

See [E2EE Key Lifecycle and Threat Model](./SHARED_NOTES_E2EE_KEY_LIFECYCLE.md) for safeguards, threat consequences and real-data release gates. These choices do not authorize source changes, Hub deployment or real-data synchronization.


## 17. Vietnamese UX/UI specification

The user-facing product name is **Ghi Chú Chung**. The detailed desktop-first overlay, Vietnamese labels, note-list/editor/sync layout, device administration, no-recovery disclosure, pairing fingerprint, mandatory full-re-encryption flow, conflict/deletion/restore states, accessibility and reduced-motion requirements are defined in [SHARED_NOTES_UI_UX_SPEC.md](./SHARED_NOTES_UI_UX_SPEC.md). This is a design proposal only; it does not authorize source changes or real-data use.

## 18. Device enrollment and pairing protocol

The normative two-device bootstrap, pairing-code, proof-of-possession, fingerprint comparison, administrator approval, state-machine, retry and revocation details are defined in [SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md](./SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md), which supplements the API contract. The first device bootstraps as the initial administrator; it explicitly approves the second device; both then have equal admin rights. The Pilot is limited to two simultaneously approved devices. Pairing-code possession never grants approval.

This protocol is design-only. It does not authorize enrollment endpoint implementation or activation, bootstrap secret provisioning, Cloudflare deployment, E2EE use or real-data synchronization. Synthetic-only restrictions and all previously approved no-recovery, two-admin and mandatory lost-device rotation decisions remain unchanged.
