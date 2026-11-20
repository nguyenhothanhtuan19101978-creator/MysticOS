# MysticOS Shared Notes — Security Remediation Design & Test Plan 40.18.9

- Status: **REMEDIATION DESIGN COMPLETE — EXACT SOURCE CHANGE SET NOT APPROVED — IMPLEMENTATION NOT STARTED — RUNTIME TESTS NOT RUN — PHASE 1 BLOCKED**
- Date: 2026-11-20
- Branch: `main`
- Parent: [40.18.8B Internal Adversarial Security Assessment](./SHARED_NOTES_INTERNAL_ADVERSARIAL_SECURITY_ASSESSMENT_40_18_8B.md)
- Method: [40.18.8A Security Assessment Method](./SHARED_NOTES_SECURITY_ASSESSMENT_METHOD_40_18_8A.md)
- Normative references: [API and Data Contract](./SHARED_NOTES_API_CONTRACT.md), [Device Enrollment and Pairing Protocol](./SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md)
- Proposed references only: [40.18.1-R Contract Reconciliation Proposal](./SHARED_NOTES_API_CRYPTO_CONTRACT_RECONCILIATION_PROPOSAL_40_18_1_R.md), [40.18.1-V Vector Specification](./SHARED_NOTES_API_CRYPTO_VECTOR_SPECIFICATION_40_18_1_V.md)
- Scope: design remediation and synthetic-only verification for findings B-01 through B-05.
- Boundary: documentation only. No source, tests, governing contracts, schema, migration, route, feature flag, key, secret, trust pin, infrastructure or deployment was changed.

## 1. Executive decision

This plan converts the five findings from 40.18.8B into bounded remediation work packages with proposed files, expected behavior, negative/positive tests, data-integrity assertions and release gates.

**No remediation implementation is authorized by this document.** The accepted Founder decisions for C-01..C-07 and POL-01..POL-05 do not make 40.18.1-R normative and do not replace independent security approval. Before implementation of contract-sensitive routes or canonicalization, an attributable independent reviewer must record decisions and the two governing contracts must be amended together under a separately approved change set.

Priority order:

1. B-01 + B-04: strict JSON parsing and semantic idempotency canonicalization as one cohesive Push work package.
2. B-02: cursor taxonomy and no-resync handling.
3. B-03: enrollment approval and signed pending-status route design, gated by normative contract closure.
4. B-05: server-side conflict-resolution transaction and route design, gated by normative contract closure and D1 transaction review.

No endpoint activation, production probing, real-data sync, E2EE activation, remote migration, secret/key provisioning or deployment is permitted.

## 2. Source baseline and evidence

The plan is based on the 40.18.8B source snapshot and re-fetched source files on `main`. Blob SHAs at design time:

| File | Blob SHA | Proposed role |
|---|---|---|
| `cloud/shared-notes-sync/src/sync/httpHandlers.ts` | `26207ead141ee5961b4d72e1c92bf6c3e2f9940b` | Push parse and Pull error mapping |
| `cloud/shared-notes-sync/src/sync/pullPersistence.ts` | `ba542bac113cb39d481ef25b6685d14d966b7168` | Cursor classification |
| `cloud/shared-notes-sync/src/sync/pushPersistence.ts` | `ac7d54f0ad9eb95ce95f17586bfb540a491885d3` | Semantic canonicalization and idempotency |
| `cloud/shared-notes-sync/src/security/strictJson.ts` | `c3022edae86a53f341d61986d2069068fd385f0b` | Existing strict JSON parser candidate |
| `cloud/shared-notes-sync/src/security/protectedRequest.ts` | `4b9c73da904cb5eeb09f762d2f257b5c4b261a29` | Authenticated raw-body boundary; expected to remain unchanged unless review finds otherwise |
| `cloud/shared-notes-sync/src/index.ts` | `df17863e70c14f9720344ff9885dbc44891ed87c` | Worker route registry and default-disabled route boundary |
| `cloud/shared-notes-sync/package.json` | `df2d57d447419745b2dc170fc550dc4a2dbf8520` | Unit/D1 test scripts and runtime versions |
| `ui/command-center/docs/integrations/SHARED_NOTES_API_CONTRACT.md` | `b30d5a02f91b6907aefbf6b9d521ecb08dbf8983` | Current normative contract; amendment requires separate approval |
| `ui/command-center/docs/integrations/SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md` | `43a301b7889fa5309dcab6cb1947a2348ca3d714` | Current normative enrollment protocol |
| `ui/command-center/docs/integrations/SHARED_NOTES_API_CRYPTO_CONTRACT_RECONCILIATION_PROPOSAL_40_18_1_R.md` | `3ed37cda219d02d63ae2ae9a98e021175dc7c334` | Accepted proposal target; remains non-normative |
| `ui/command-center/docs/integrations/SHARED_NOTES_API_CRYPTO_VECTOR_SPECIFICATION_40_18_1_V.md` | `00d0bfbfdea5a263d5f6e52b6b265384846fca72` | Future vector package specification |

Before every future source edit, fetch the latest `main` file and SHA again. These SHAs are a design baseline, not permission to overwrite later changes.

## 3. Remediation work package R-01 — B-01 strict JSON parsing

### Goal

Reject ambiguous JSON before schema validation, operation canonicalization or any D1 write, while preserving the existing authenticated raw-body digest/signature boundary.

### Proposed files

- Modify: `cloud/shared-notes-sync/src/sync/httpHandlers.ts`.
- Reuse after confirming behavior: `cloud/shared-notes-sync/src/security/strictJson.ts`.
- Candidate tests to add after inspecting current test conventions:
  - `cloud/shared-notes-sync/src/security/strictJson.test.ts` (parser unit cases if no equivalent exists).
  - `cloud/shared-notes-sync/src/sync/httpHandlers.test.ts` (HTTP-level Push rejection).
  - Extend/add D1 handler tests under the repository's existing Vitest D1 configuration.

These test paths are proposed; repository search did not establish that these exact files already exist.

### Design

1. Keep request authentication and raw-body SHA-256 verification before parsing.
2. Feed the exact authenticated raw bytes to a fatal UTF-8 decoder.
3. Parse with a duplicate-key-rejecting strict parser. Do not parse with native `JSON.parse` first and then validate the already-collapsed object.
4. Preserve strict schema validation, unknown-field rejection and full-batch validation before persistence.
5. Treat malformed UTF-8, invalid JSON and duplicate keys as generic client errors; do not echo raw body, field values or sensitive parser internals.
6. Do not alter the raw request digest or signature input as part of this fix.
7. Do not conflate transport-body hash with semantic operation idempotency hash.

### Required tests

- Positive: valid canonical Push body accepted and reaches the normal synthetic persistence path.
- Negative: duplicate top-level property; duplicate nested property; duplicate escaped-equivalent property names; duplicate key in one operation of a multi-operation batch; malformed UTF-8; truncated JSON; trailing non-JSON content.
- Authorization ordering: unauthenticated request must not reach JSON parsing/persistence; authenticated malformed JSON must not reach persistence.
- Zero-mutation assertion for every rejected request: no note row, operation/idempotency row, Change Log row, conflict row or durable outcome is inserted/changed.
- Error response must not include submitted note content or raw request bytes.

### Exit criteria

- Duplicate keys rejected at every object depth.
- All rejected requests leave the complete relevant D1 state unchanged.
- Valid positive fixtures remain compatible with the agreed normative schema.
- Exact runtime command/output and fixture hashes are captured.

## 4. Remediation work package R-02 — B-04 semantic idempotency canonicalization

### Goal

Make semantic operation identity deterministic and interoperable, independently of the exact raw transport-body digest.

### Normative dependency

The current `canonicalJson` helper must not be silently declared RFC 8785-compliant. The 40.18.1-R proposal specifies a versioned JCS profile, canonicalization identifier and domain-separation prefix, but the proposal remains non-normative pending independent review and coordinated contract amendments.

### Proposed files

- Modify only after contract approval: `cloud/shared-notes-sync/src/sync/pushPersistence.ts`.
- Add/reuse a dedicated canonicalization module only if the approved change set chooses one; candidate: `cloud/shared-notes-sync/src/security/pushOperationCanonicalization.ts`.
- Add deterministic fixture package following 40.18.1-V layout under a dedicated vector directory.
- Add Worker unit tests and D1 idempotency tests; exact test paths to be fixed after checking current repository test conventions.
- Browser/client canonicalization implementation and tests must be named in the approved cross-runtime change map; do not assume Worker-only conformance is sufficient.

### Design

1. Freeze canonicalization ID, domain prefix, schema version, included semantic fields and treatment of unknown fields in the two normative contracts.
2. Reject duplicate JSON member names before producing an object model.
3. Canonicalize the validated semantic operation using the exact approved JCS profile.
4. Hash the exact domain-separated canonical bytes using SHA-256.
5. Continue to calculate and verify the raw HTTP body digest separately at the protected-request layer.
6. Ensure signature bytes, transport whitespace and JSON property order do not accidentally enter semantic operation identity unless the normative contract explicitly requires them.
7. Ensure semantically meaningful differences produce different hashes and semantically equivalent representations produce the same hash.
8. Reuse the stable operation ID for retries; same ID with different semantic request hash must be rejected without mutation.

### Required vector coverage

- Property order permutations.
- Whitespace permutations.
- Nested objects and arrays.
- Unicode normalization/non-normalization and escaped-equivalent strings.
- Null versus omitted fields.
- Integers, fractions, exponent notation, negative zero and numeric boundary cases supported by the schema.
- Unknown/unsupported fields and schema versions.
- Duplicate object keys (must be rejected before hashing).
- Same operation ID + same semantic body; same operation ID + changed semantic body.
- Cross-runtime exact canonical UTF-8 bytes, digest hex and independent expected oracle.

### Exit criteria

- Browser and Worker produce byte-for-byte identical canonical bytes and hashes for every positive vector.
- Every negative vector is rejected consistently.
- Duplicate-key cases never produce a semantic hash.
- Replayed operation ID returns the durable prior outcome; changed semantic content under the same ID is rejected.
- D1 state assertions prove no duplicate logical mutation.

## 5. Remediation work package R-03 — B-02 cursor taxonomy

### Goal

Separate invalid cursor input, actual cursor expiry and storage/service failure. The current no-expiry Pilot must not return `410 CURSOR_EXPIRED` for malformed, unknown or wrong-scope cursors.

### Proposed files

- Modify: `cloud/shared-notes-sync/src/sync/pullPersistence.ts`.
- Modify: `cloud/shared-notes-sync/src/sync/httpHandlers.ts`.
- Amend only after approval: `ui/command-center/docs/integrations/SHARED_NOTES_API_CONTRACT.md`.
- Add/extend unit and D1 Pull tests under current Vitest conventions.

### Design

1. Define distinct internal outcomes/errors for:
   - malformed, unknown, wrong-workspace or wrong-device cursor: invalid;
   - recognized cursor rendered unusable by an explicitly approved retention/compaction policy: expired;
   - D1/service failure: unavailable.
2. In the current no-expiry Pilot, no retention policy may manufacture an expiry state. A cursor token that is not recognized is invalid, not expired.
3. Map invalid to generic `400 CURSOR_INVALID`.
4. Reserve `410 CURSOR_EXPIRED` for a future, documented and approved retention policy only.
5. Map storage failure to retryable `503` without claiming the cursor expired.
6. Invalid cursor must never trigger staged full resync, reset local state, delete local data or advance the cursor.
7. Avoid exposing whether a token belongs to another workspace/device; use a generic invalid response.
8. Keep cursor scope bound to authenticated workspace and device.

### Required tests

- Empty, malformed, oversized, unknown and tampered cursor.
- Valid cursor belonging to a different workspace.
- Valid cursor belonging to a different device in the same workspace.
- Recognized valid cursor at first, middle and final page.
- Simulated D1 read failure.
- Simulated expiry only in a future test fixture where retention is explicitly enabled.
- Assert generic error response, no cross-scope data disclosure, no D1 mutation, no local resync signal for invalid cursors and no cursor advancement.
- Confirm the no-expiry Pilot never emits 410.

### Exit criteria

- Every cursor state has one documented internal type and HTTP mapping.
- All invalid/wrong-scope cases return 400 and never cause resync.
- Service failure is distinguishable from invalid input.
- Tests prove the authenticated device/workspace scope is enforced.

## 6. Remediation work package R-04 — B-03 enrollment approval and pending status

### Goal

Implement the accepted C-01/C-03 route and request-binding behavior only after the independent reviewer approves the exact wire contract.

### Contract gate

- C-01 canonical approval path: `POST /v1/devices/{pendingDeviceId}/approve`.
- C-03 pending-status query must bind `deviceId`, `pairingRequestId` and `pairingSessionId` in the exact signed request target, with exact order/encoding fixed by the approved contract.
- No target identifier may be selected from an unsigned body.
- Both governing API and Enrollment Protocol documents must be updated together only after independent review. 40.18.1-R remains a proposal until that happens.

### Proposed files

- Modify: `cloud/shared-notes-sync/src/index.ts` for route registration only after route design and contract approval.
- Add narrowly scoped route handlers under `cloud/shared-notes-sync/src/security/` or the established handler boundary after repository conventions are confirmed.
- Reuse/review: `cloud/shared-notes-sync/src/security/enrollmentService.ts`, `enrollmentStore.ts`, `protectedRequest.ts`.
- Modify client transport only after the exact signed target is frozen:
  `ui/command-center/src/features/shared-notes/sync/security/enrollmentTransportClient.ts`.
- Add route/service/D1 tests and exact signing vectors.

### Design and controls

- Parse path IDs as canonical UUIDv4; reject alternate encodings, duplicate target selectors and body-supplied target IDs.
- Authenticate the administrator device and bind exact HTTP method + path + query in the signed request.
- Re-read pending device, workspace, state, administrator status and fingerprint within the transaction boundary used for approval.
- Enforce capacity and state transitions atomically; concurrent approvals must not exceed the two-device cap.
- Pending-status response must be authenticated independently; a valid signed request alone does not authenticate the response.
- Do not reveal whether an arbitrary device/request/session identifier exists outside the caller's authorized scope.
- Preserve equal-admin policy and explicitly document that either approved admin can independently approve/revoke/rotate; no quorum is added by this plan.
- Route remains disabled by default. Tests call isolated handlers/test worker with synthetic fixtures, not deployed endpoints.

### Required tests

- Correct approval; wrong pending ID; body target substitution; path normalization/encoded slash; wrong workspace; non-admin; already approved/revoked/expired pending state; stale fingerprint; duplicate approval; concurrent approval/capacity race.
- Pending-status exact identifier tuple; missing/duplicate/reordered query parameters; mismatched tuple; wrong device/workspace; stale or replayed proof; altered response; invalid signature.
- Assert no unauthorized state mutation, no second device beyond capacity, and atomic audit event/state transition.

### Exit criteria

- Independent reviewer approves C-01/C-03 wire semantics.
- Both normative contracts agree exactly.
- Cross-runtime signing vectors pass independently.
- D1 concurrency and atomicity tests pass in isolated synthetic environment.
- No endpoint is enabled in any shared or production environment by this work package.

## 7. Remediation work package R-05 — B-05 server-side conflict resolution

### Goal

Specify and test a durable, idempotent and atomic Hub conflict-resolution operation. Local UI resolution alone does not close the server-side requirement.

### Contract gate

C-06 proposal requires a stable request identity, expected server version, explicit resolution choice and a stable resolution operation identity for choices that mutate local content. Exact route, request schema, error taxonomy and persistence semantics must be finalized by the independent reviewer and incorporated into both normative contracts where applicable before implementation.

### Proposed files

- Modify: `cloud/shared-notes-sync/src/index.ts` only to register the approved route after contract closure.
- Add a dedicated conflict-resolution handler/service module under `cloud/shared-notes-sync/src/sync/` after architecture review.
- Modify: `cloud/shared-notes-sync/src/sync/pushPersistence.ts` only if shared transaction helpers are required and separately reviewed.
- Add D1 migration only if the approved design proves a schema change is required; migration is a separate explicit approval and is not assumed here.
- Add unit, D1 and concurrency tests using synthetic conflict fixtures.

### Transaction invariant

One resolution must atomically commit all applicable records:
- conflict state/decision;
- note projection and new version (when choice mutates content);
- idempotency/request identity record;
- Change Log event;
- durable operation outcome/audit record.

If any component fails, none may become visible as committed. A transaction must not mark a conflict resolved while leaving the note projection unchanged, nor update the note without a corresponding Change Log/idempotency result.

### Required tests

- KEEP_HUB / no mutation path.
- KEEP_LOCAL and MERGE with valid stable resolution operation identity.
- Missing/invalid resolution identity.
- Same request identity + same body replay.
- Same request identity + changed body rejection.
- Stale expected server version.
- Conflict already resolved; duplicate resolution; unauthorized device/workspace.
- Two administrators resolve concurrently.
- Lost response and retry.
- Injected failure at each transaction statement/boundary.
- Verify atomic before/after snapshots across conflict, note, version, Change Log, idempotency and outcome tables.

### Exit criteria

- Normative C-06 schema and semantics approved independently.
- D1 transaction design reviewed before code.
- All concurrency/retry/fault-injection tests pass with zero partial commits.
- No migration unless separately approved.
- Route remains disabled by default.

## 8. Consolidated file-level change map

This is a proposed map, not an approved implementation list.

| Work package | Existing files proposed for modification | New test/implementation files proposed |
|---|---|---|
| R-01 | `src/sync/httpHandlers.ts` | strict JSON unit tests; Push HTTP/D1 negative tests |
| R-02 | `src/sync/pushPersistence.ts`; client canonicalization implementation after locating exact existing module | canonicalization module if needed; vector fixtures; Worker + browser cross-runtime tests |
| R-03 | `src/sync/pullPersistence.ts`, `src/sync/httpHandlers.ts` | Pull unit/D1 taxonomy tests |
| R-04 | `src/index.ts`; enrollment service/store only as needed; client `enrollmentTransportClient.ts`; both normative contracts after approval | route/service tests; D1 race tests; signing vectors |
| R-05 | `src/index.ts`; new conflict handler/service; `pushPersistence.ts` only if justified | conflict D1 transaction, concurrency and fault-injection tests |

No test path is claimed to exist until confirmed. Before coding, inspect the current test tree, Vitest setup, D1 fixture helpers, migration layout and client crypto implementation, then freeze exact file names and owners in the change request.

## 9. Execution sequence and release gates

| Stage | Work | Gate |
|---|---|---|
| G0 | Independent reviewer receives 40.18.8 handoff, 40.18.8A method, 40.18.8B findings and current SHAs | Attributable reviewer and scope accepted |
| G1 | Review/approve 40.18.1-R and 40.18.1-V; amend both normative contracts in a coordinated documentation-only change | Security decision recorded; contracts consistent |
| G2 | Submit exact R-01/R-02 source + test change set | Founder explicitly approves exact files and behavior |
| G3 | Implement R-01/R-02 on isolated synthetic test fixtures | Unit + cross-runtime + D1 tests pass |
| G4 | Submit exact R-03 change set | Separate Founder approval; no-resync behavior specified |
| G5 | Implement/test R-03 | Cursor taxonomy and zero-mutation assertions pass |
| G6 | Submit exact R-04/R-05 route/transaction change sets | Independent review + explicit Founder approval; D1 design accepted |
| G7 | Implement/test R-04/R-05 with routes disabled by default | Route, auth, concurrency, atomicity and fault-injection evidence passes |
| G8 | Independent re-review of exact final SHAs and evidence | No open Critical/High finding for proposed gate; independent decision recorded |
| G9 | Phase 1 exit review | All P1-01..P1-14 mandatory criteria demonstrated; separate activation approval still required |

Passing tests do not by themselves authorize endpoint activation, deployment, E2EE, key provisioning or real-data use.

## 10. Evidence capture template

Every executed test must record:
- finding/work package and test/vector ID;
- exact repository commit and Git blob SHAs;
- runtime, package manager, Vitest, Worker/D1 simulator and browser versions;
- exact command and exit code;
- fixture ID and SHA-256;
- expected and observed HTTP status/body (redacted), state snapshots and D1 row counts;
- before/after values for note, conflict, idempotency, Change Log, cursor and audit state as applicable;
- operator identity and timestamp;
- independent reviewer observation/decision;
- linked failure logs with secrets and note content removed.

A source-level expectation, test file existing in the repository, or green local test does not prove deployed edge controls or cross-machine behavior.

## 11. Rollback and containment

- Keep all challenge/Push/Pull/enrollment/approval/revocation/conflict routes disabled by default.
- For R-01/R-02/R-03, rollback must not restore ambiguous parsing, incorrect cursor resync semantics or non-versioned canonicalization. If a regression occurs, retain the endpoint disabled and revert only the approved code commit after preserving test evidence.
- For R-04/R-05, do not expose a partially implemented route. Revert route registration and handler changes together; do not roll back a data migration without a separately reviewed data-safe rollback plan.
- Do not delete or rewrite synthetic evidence to make tests pass.
- No production rollback or data recovery procedure is implied by this plan.

## 12. Current disposition

- B-01: DESIGN READY — implementation not started.
- B-02: DESIGN READY — implementation not started.
- B-03: ROUTE DESIGN READY IN PRINCIPLE — contract/security approval and implementation absent.
- B-04: DESIGN DEPENDS ON NORMATIVE JCS PROFILE — implementation not started.
- B-05: TRANSACTION/ROUTE DESIGN READY IN PRINCIPLE — independent contract and D1 review required.
- Runtime/unit/D1/cross-runtime/browser tests: **NOT RUN**.
- Independent security decision: **PENDING**.
- Source changes: **NONE**.
- Endpoint activation / real-data use / deployment: **NOT AUTHORIZED**.

**Final gate: REMEDIATION DESIGN COMPLETE — EXACT CHANGE SET AND IMPLEMENTATION NOT APPROVED — PHASE 1 BLOCKED.**
