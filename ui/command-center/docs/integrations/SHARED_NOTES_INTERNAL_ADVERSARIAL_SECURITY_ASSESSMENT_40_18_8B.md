# MysticOS Shared Notes — Internal Adversarial Security Assessment 40.18.8B

- Status: **INTERNAL READ-ONLY SOURCE REVIEW COMPLETE — FINDINGS OPEN — RUNTIME TESTS NOT EXECUTED — INDEPENDENCE NOT ESTABLISHED — PHASE 1 BLOCKED**
- Date: 2026-11-20
- Branch: `main`
- Parent method: [40.18.8A Security Assessment Method](./SHARED_NOTES_SECURITY_ASSESSMENT_METHOD_40_18_8A.md)
- Independent handoff: [40.18.8 Independent Security Review Handoff](./SHARED_NOTES_INDEPENDENT_SECURITY_REVIEW_HANDOFF_40_18_8.md)
- Owner decisions: [40.18.7 Owner / Security Decision Packet](./SHARED_NOTES_OWNER_SECURITY_DECISION_PACKET_40_18_7.md)
- Scope: bounded internal adversarial desk review of current repository source against C-01..C-07, POL-01..POL-05 and SR-01..SR-16.
- Boundary: read-only source inspection and documentation only. No source/test/contract/schema changes, no endpoint invocation, no deployment, no migration, no keys/secrets, no production probing and no real data.

## 1. Executive decision

**INTERNAL REVIEW RESULT: BLOCKED — OPEN HIGH FINDINGS AND UNIMPLEMENTED CONTRACT REQUIREMENTS.**

The review identified two concrete source/contract mismatches requiring remediation before any sync endpoint could be considered for activation:

1. Push parses the authenticated raw request body with native `JSON.parse`, although a duplicate-key-rejecting strict JSON parser exists in the repository. This leaves duplicate object keys ambiguous before semantic idempotency hashing.
2. Pull maps every invalid/unavailable cursor—including malformed, unknown and wrong-device/workspace cursors—to `410 CURSOR_EXPIRED`, even though the Pilot has no cursor expiry and the accepted C-05 proposal requires `400 CURSOR_INVALID` for those cases.

The accepted C-01/C-03/C-06 behaviors are not implemented as HTTP routes in the current Worker. This is recorded as an implementation/release blocker, not as an exploitable live endpoint: the Worker returns `503 HUB_ENDPOINT_NOT_ENABLED` for unimplemented `/v1/*` routes, and enrollment routes are not mounted.

No runtime tests, D1 tests, cross-runtime vectors, browser tests, penetration tests, cryptographic known-answer tests or deployed-control checks were executed in this assessment. This report does not certify security or independence.

## 2. Scope and evidence set

All source evidence below was fetched from `main` and identified by Git blob SHA at review time.

| File | Blob SHA |
|---|---|
| `cloud/shared-notes-sync/src/index.ts` | `df17863e70c14f9720344ff9885dbc44891ed87c` |
| `cloud/shared-notes-sync/src/sync/httpHandlers.ts` | `26207ead141ee5961b4d72e1c92bf6c3e2f9940b` |
| `cloud/shared-notes-sync/src/sync/pullPersistence.ts` | `ba542bac113cb39d481ef25b6685d14d966b7168` |
| `cloud/shared-notes-sync/src/sync/pushPersistence.ts` | `ac7d54f0ad9eb95ce95f17586bfb540a491885d3` |
| `cloud/shared-notes-sync/src/sync/operationContract.ts` | `9f3c100e2d340ea559a10c6797b2fe346fea632c` |
| `cloud/shared-notes-sync/src/security/strictJson.ts` | `c3022edae86a53f341d61986d2069068fd385f0b` |
| `cloud/shared-notes-sync/src/security/protectedRequest.ts` | `4b9c73da904cb5eeb09f762d2f257b5c4b261a29` |
| `cloud/shared-notes-sync/src/security/enrollmentService.ts` | `e15100b43505eac88617f75b1e38575a713ff332` |
| `cloud/shared-notes-sync/src/security/enrollmentStore.ts` | `ca86c246ff079f095b3b6d5c8e1d8865648281f0` |
| `ui/command-center/src/features/shared-notes/sync/security/enrollmentTransportClient.ts` | `7bdff3119fdc2fb13c207418169f0d523c559967` |
| `ui/command-center/docs/integrations/SHARED_NOTES_API_CONTRACT.md` | `b30d5a02f91b6907aefbf6b9d521ecb08dbf8983` |
| `ui/command-center/docs/integrations/SHARED_NOTES_API_CRYPTO_CONTRACT_RECONCILIATION_PROPOSAL_40_18_1_R.md` | `3ed37cda219d02d63ae2ae9a98e021175dc7c334` |
| `ui/command-center/docs/integrations/SHARED_NOTES_API_CRYPTO_VECTOR_SPECIFICATION_40_18_1_V.md` | `00d0bfbfdea5a263d5f6e52b6b265384846fca72` |
| `ui/command-center/docs/integrations/SHARED_NOTES_SECURITY_ASSESSMENT_METHOD_40_18_8A.md` | `5ad5eec291487e06783210310209d7d33d03933e` |

The current repository package declares `test:unit` and `test:d1` scripts under `cloud/shared-notes-sync/package.json`. The repository was inspected through GitHub source retrieval; no checked-out working tree/runtime was available to execute these scripts. Therefore test execution is explicitly **NOT RUN**.

## 3. Findings register

### B-01 — Push accepts duplicate JSON object keys before semantic validation

- Severity: **HIGH**
- Status: **CONFIRMED BY SOURCE INSPECTION — NOT RUNTIME-REPRODUCED**
- Affected files:
  - `cloud/shared-notes-sync/src/sync/httpHandlers.ts` — `handlePush`
  - `cloud/shared-notes-sync/src/security/strictJson.ts` — `parseStrictJson`
  - `cloud/shared-notes-sync/src/sync/pushPersistence.ts` — `canonicalJson` / `processOne`
- Evidence:
  - `authenticateProtectedRequest` returns the exact authenticated `rawBody` after computing and verifying the raw-body SHA-256.
  - `handlePush` then decodes that byte array and calls native `JSON.parse`.
  - A strict parser is present and explicitly rejects duplicate object keys at every nesting depth, but the Push handler does not use it. The strict parser is used by the challenge-request handler.
  - After parsing and schema validation, `processOne` computes the semantic idempotency hash from `canonicalJson(operation)`. Duplicate JSON keys have already been collapsed by native parsing before this hash is computed.
- Security consequence:
  - Distinct raw JSON representations with duplicate member names can be interpreted differently by parsers with different duplicate-key policies. The Hub's current semantic hash is computed only after the ambiguous representation has been collapsed.
  - The raw request signature still binds the exact transmitted bytes; this finding does **not** demonstrate signature forgery or authentication bypass. It is a parser/canonicalization and cross-runtime idempotency ambiguity.
- Required disposition:
  - Reject duplicate keys before schema validation and before semantic hashing; use the strict parser on the authenticated raw bytes or an equivalently verified parser.
  - Add nested duplicate-key vectors (including escaped-equivalent property names), and assert HTTP rejection plus zero D1 mutation/idempotency/Change Log writes.
  - Keep exact raw-body digest and semantic operation digest as separate values.
- Gate: **BLOCKS C-02 CONFORMANCE AND PUSH RELEASE REVIEW.**

### B-02 — Invalid Pull cursors are classified as expired in a no-expiry Pilot

- Severity: **HIGH**
- Status: **CONFIRMED BY SOURCE INSPECTION — NOT RUNTIME-REPRODUCED**
- Affected files:
  - `cloud/shared-notes-sync/src/sync/pullPersistence.ts` — `PullCursorInvalidError`, `readPullPage`
  - `cloud/shared-notes-sync/src/sync/httpHandlers.ts` — `handlePull`
  - `ui/command-center/docs/integrations/SHARED_NOTES_API_CONTRACT.md`
- Evidence:
  - `readPullPage` raises the same `PullCursorInvalidError` for malformed cursor lengths, unknown tokens, wrong workspace/device scope and invalid stored sequence values.
  - The HTTP handler maps that single error to `410 CURSOR_EXPIRED` and tells the client to perform staged full resync.
  - The API contract states that Pilot cursor and Change Log rows do not expire automatically.
  - Accepted proposal 40.18.1-R C-05 requires malformed/unknown/wrong-scope cursors to return generic `400 CURSOR_INVALID`; `410 CURSOR_EXPIRED` is reserved for a recognized cursor made unusable by a separately approved retention/compaction policy. The no-expiry Pilot must not emit 410 for invalid cursors.
  - The end-to-end protected resync route/Sync Agent is not enabled, so no successful recovery path was established.
- Security consequence:
  - The current API response conflates hostile/invalid input with actual history expiry. A future client following the current 410 contract could initiate an unnecessary recovery path. No data loss or cross-tenant disclosure was reproduced in this review.
- Required disposition:
  - Separate invalid, genuinely expired and storage-unavailable outcomes.
  - In the current no-expiry Pilot, return a generic 400 for malformed, unknown and wrong-scope tokens; never trigger resync for these values.
  - Add wrong-device, wrong-workspace, malformed, unknown and storage-failure D1 tests; assert no data mutation and no resync trigger.
- Gate: **BLOCKS C-05 CONFORMANCE AND PULL RELEASE REVIEW.**

### B-03 — Accepted approval route and signed pending-status endpoint are not implemented

- Severity: **BLOCKER — IMPLEMENTATION ABSENT**
- Status: **CONFIRMED ROUTING GAP; NO LIVE ROUTE CLAIMED**
- Affected files:
  - `cloud/shared-notes-sync/src/index.ts`
  - `cloud/shared-notes-sync/src/security/enrollmentService.ts`
  - `cloud/shared-notes-sync/src/security/enrollmentStore.ts`
- Evidence:
  - Worker routing contains health, challenge, Push and Pull handlers. Other `/v1/*` paths return `503 HUB_ENDPOINT_NOT_ENABLED`.
  - The Worker route registry does not mount `POST /v1/devices/{pendingDeviceId}/approve` or `GET /v1/devices/enrollment-status`.
  - Enrollment service/store source contains bootstrap/pair persistence orchestration, but that is not an HTTP route implementation.
  - The accepted C-01/C-03 target-binding requirements therefore cannot be verified end-to-end in the current Worker.
- Security consequence:
  - No active approval/status endpoint was found to exploit. The blocker is absence of the approved behavior and its testable security boundary.
- Required disposition:
  - Keep the routes disabled.
  - Before any implementation, freeze both governing contracts together, generate exact path/query signing vectors, implement strict route parsing and bind all target identifiers into the signed request target.
  - Add route-level negative tests for target substitution, path normalization, query reordering/duplicates, wrong pending device and cross-workspace access.
- Gate: **C-01 AND C-03 NOT IMPLEMENTED; PHASE 1 BLOCKED.**

### B-04 — Push idempotency canonicalization does not yet match accepted C-02 proposal

- Severity: **HIGH**
- Status: **CONFIRMED BY SOURCE INSPECTION — NORMATIVE CONTRACT AMENDMENT STILL PENDING**
- Affected file: `cloud/shared-notes-sync/src/sync/pushPersistence.ts`
- Evidence:
  - Current `canonicalJson` recursively sorts object keys and uses JavaScript `JSON.stringify` for values.
  - `processOne` hashes the resulting canonicalized operation.
  - The accepted proposal specifies an explicit RFC 8785 JCS profile, canonicalization identifier, versioned domain-separation prefix and strict duplicate-key rejection before parsing.
  - The current source hash path does not add the proposed canonicalization prefix/identifier and currently receives a value parsed by native `JSON.parse`.
  - 40.18.1-R remains non-normative pending independent security review and coordinated updates to the two governing contracts. This finding records non-conformance to the accepted target, not a claim that the proposal silently became the current normative contract.
- Required disposition:
  - Do not treat the existing helper as proven RFC 8785 conformance.
  - Freeze the normative byte-level contract, generate expected byte/hash fixtures and verify independently in browser Web Crypto and the Worker runtime.
  - Include numeric edge cases, Unicode, null/omitted, unknown fields, duplicate keys and operation versioning.
- Gate: **C-02 NOT CLOSED.**

### B-05 — Hub conflict-resolution API and atomic resolution path are absent

- Severity: **BLOCKER — IMPLEMENTATION ABSENT**
- Status: **CONFIRMED BY ROUTE/SOURCE INVENTORY**
- Affected files:
  - `cloud/shared-notes-sync/src/index.ts`
  - `cloud/shared-notes-sync/src/sync/pushPersistence.ts`
  - `ui/command-center/docs/integrations/SHARED_NOTES_API_CRYPTO_CONTRACT_RECONCILIATION_PROPOSAL_40_18_1_R.md`
- Evidence:
  - Push persistence can create a conflict record and return a conflict outcome.
  - No conflict-resolution HTTP handler/route was found in the Worker route registry.
  - The accepted C-06 proposal requires request identity/idempotency, expected server version, stable resolution operation identity, and atomic coupling of conflict resolution, note projection, idempotency record and Change Log.
  - The exact accepted server-side resolution contract is therefore not executable or verified.
- Security consequence:
  - No live resolution endpoint was found to exploit. Conflict resolution must not be represented as complete based on the local IndexedDB resolution workflow or conflict-record creation alone.
- Required disposition:
  - Keep server-side conflict resolution unavailable.
  - Implement only after normative contract closure and an independently reviewed transaction design.
  - Test same-ID/same-body replay, same-ID/changed-body rejection, lost response, concurrent resolution, stale expected version and injected failure at every transaction boundary; assert all-or-nothing state.
- Gate: **C-06 NOT IMPLEMENTED; CONFLICT FLOW RELEASE BLOCKED.**

## 4. Positive observations — limited to inspected source

These observations are not security approvals:

- **C-04 principal binding:** `validatePushBatch` checks the batch workspace and every operation's workspace/device against the authenticated workspace/device. The handler validates the full batch before calling persistence. This is a useful fail-closed boundary; runtime/D1 zero-mutation tests were not executed here.
- **Raw request binding:** protected-request authentication hashes the exact body bytes and verifies the challenge/signature before returning the same raw byte array to the handler. This does not cure duplicate-key parsing after authentication.
- **Push transaction structure:** operation reservation, note mutation, Change Log insertion, conflict insertion and outcome finalization are submitted through one D1 batch per operation. Actual D1 transactional semantics, constraint behavior and concurrency safety were not independently executed or proven here.
- **Enrollment service boundary:** bootstrap/pair orchestration recomputes capability hashes and uses the D1 persistence layer; it does not establish a mounted endpoint, provider identity, deployed signer or trusted production key.
- **Disabled-route boundary:** the Worker requires explicit environment flags for challenge/Push/Pull and returns disabled responses for unmounted `/v1/*` paths. This is source-level evidence only; deployed environment and edge policy were not inspected.

## 5. Coverage matrix

| Review area | Internal result | Evidence status |
|---|---|---|
| SR-01 Approval route binding | BLOCKED — route absent | Source inventory |
| SR-02 Canonicalization / duplicate keys | FINDINGS B-01, B-04 | Source inspection |
| SR-03 Pending-status binding | BLOCKED — route absent | Source inventory |
| SR-04 Principal binding | PARTIAL POSITIVE | Source inspection; no runtime execution |
| SR-05 Cursor taxonomy | FINDING B-02 | Source inspection |
| SR-06 Conflict resolution | BLOCKED — route absent | Source inventory |
| SR-07 Four state machines | NOT TESTED / PARTIAL | Service/store only; no end-to-end route |
| SR-08 Equal-admin model | POLICY ACCEPTED; technical controls NOT TESTED | Prior owner decision only |
| SR-09 No recovery | POLICY ACCEPTED; lifecycle proof NOT TESTED | Design documents only |
| SR-10 Local-only attachments | NOT TESTED | No data-flow/runtime test in this assessment |
| SR-11 Synthetic-only boundary | PARTIAL POSITIVE | Source flags/schema; deployed boundary unverified |
| SR-12 Offline revocation | NOT TESTED | No offline device lifecycle execution |
| SR-13 Cryptographic lifecycle | NOT TESTED | No executable cross-runtime vectors or key lifecycle run |
| SR-14 Edge/privacy/operator | BLOCKED | No deployed CORS/WAF/log/key-custody evidence |
| SR-15 D1 concurrency | NOT TESTED | D1 suite not executed |
| SR-16 Client/two-device UX | NOT TESTED | No two-machine browser/accessibility run |

No SR item is marked independently approved. No Critical/High residual risk is accepted as technically mitigated by this report.

## 6. Test execution record

| Test class | Result | Reason |
|---|---|---|
| Unit tests | NOT RUN | No checked-out runtime/worktree available in this review |
| D1 tests | NOT RUN | No local D1/Vitest execution |
| Cross-runtime vectors | NOT RUN | 40.18.1-V is a specification, not an executable fixture package |
| Browser/two-device tests | NOT RUN | No two-machine environment or browser run |
| Penetration testing | NOT RUN | Explicitly outside this read-only desk review |
| Deployed edge/configuration review | NOT RUN | No deployed configuration evidence inspected |
| Production testing | PROHIBITED | Outside the approved synthetic-only scope |

No test result is PASS. No exploit was executed. Findings B-01 and B-02 are source-confirmed behavior, not runtime-reproduced exploit demonstrations.

## 7. Required remediation sequence

1. Resolve B-01 and B-04 as one canonicalization work package: strict duplicate-key rejection, exact raw-body digest handling, normative JCS profile/prefix and cross-runtime vectors.
2. Resolve B-02: cursor error taxonomy and no-resync behavior for invalid values, with D1 zero-mutation assertions.
3. Complete the normative contract amendment for C-01..C-07 only after the independent reviewer has recorded decisions; do not silently treat 40.18.1-R as normative.
4. Implement the missing approval/status/conflict-resolution routes only after a separate exact source change set is proposed and explicitly authorized.
5. Execute unit, D1, concurrency, cross-runtime and two-device tests in isolated synthetic infrastructure; preserve exact commands, environment versions and artifacts.
6. Obtain attributable independent reviewer decisions for all SR-01..SR-16 and a separate operations review for edge/privacy/signer custody.

## 8. Authorization and release boundary

This assessment authorizes no remediation code changes. It does not authorize:
- enabling challenge, Push, Pull, enrollment, approval, revocation or conflict-resolution endpoints;
- changing either governing contract or applying a migration;
- provisioning bootstrap capabilities, signing keys, ECDH keys, DEKs, trust anchors, secrets or provider credentials;
- deploying Cloudflare/AWS infrastructure or changing CORS/WAF/rate-limit settings;
- E2EE activation, remote D1 migration, device enrollment, real-data sync or production probing.

**Final gate: INTERNAL SOURCE REVIEW COMPLETE — B-01/B-02 OPEN — C-01/C-03/C-06 IMPLEMENTATION ABSENT — RUNTIME AND INDEPENDENT REVIEW PENDING — PHASE 1 BLOCKED.**
