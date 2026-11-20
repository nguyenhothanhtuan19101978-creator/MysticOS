# MysticOS Shared Notes — Internal Remediation Preparation 40.18.12

- Status: **READ-ONLY SOURCE PREPARATION COMPLETE — NO SOURCE/TEST CHANGES — NO RUNTIME TESTS RUN — CONTRACT-SENSITIVE IMPLEMENTATION NOT AUTHORIZED — PHASE 1 BLOCKED**
- Date: 2026-11-20
- Branch: `main`
- Parent: [40.18.10 Independent Contract Review & Remediation Authorization Gate](./SHARED_NOTES_INDEPENDENT_CONTRACT_REVIEW_AUTHORIZATION_GATE_40_18_10.md)
- Remediation design: [40.18.9 Security Remediation Design & Test Plan](./SHARED_NOTES_SECURITY_REMEDIATION_DESIGN_TEST_PLAN_40_18_9.md)
- Internal assessment: [40.18.8B Internal Adversarial Security Assessment](./SHARED_NOTES_INTERNAL_ADVERSARIAL_SECURITY_ASSESSMENT_40_18_8B.md)
- Scope: read-only source/test inventory, exact test-file mapping, dependency ordering, and synthetic-only execution preparation.
- Boundary: documentation only. No source, test, contract, schema, migration, route, flag, key, secret, infrastructure or deployment changes.

## 1. Decision

The user elected to skip the 40.18.11 independent-reviewer intake for now. This workstream therefore proceeds only with internal preparation that does not require treating proposed contract changes as normative.

**Skipping reviewer intake is not a waiver of independent security review and does not authorize contract-sensitive implementation.** This packet does not mark C-01..C-07 independently accepted, does not amend either governing contract, and does not authorize endpoint activation.

The preparation is read-only. No test command was run in this workstream.

## 2. Source snapshot inspected

All paths below were re-fetched from `main` during 40.18.12. Blob SHAs are the exact read-only snapshot used for this preparation; re-fetch before any future edit.

| File | Blob SHA | Preparation observation |
|---|---|---|
| `cloud/shared-notes-sync/src/sync/httpHandlers.ts` | `26207ead141ee5961b4d72e1c92bf6c3e2f9940b` | Push uses native `JSON.parse`; Pull maps every `PullCursorInvalidError` to `410 CURSOR_EXPIRED` and tells client to staged-resync |
| `cloud/shared-notes-sync/src/security/strictJson.ts` | `c3022edae86a53f341d61986d2069068fd385f0b` | Existing duplicate-key-rejecting parser; bounded depth/node count; fatal UTF-8 decoding is caller responsibility |
| `cloud/shared-notes-sync/src/security/strictJson.test.ts` | `a163879c32318ede44ad9fb1d8b0309b5e775c9b` | Existing unit tests cover valid JSON, top-level/nested duplicate keys, escaped-equivalent keys, malformed JSON, depth/node limits and prototype-like keys |
| `cloud/shared-notes-sync/src/security/protectedRequest.ts` | `4b9c73da904cb5eeb09f762d2f257b5c4b261a29` | Authenticates exact raw-body digest and returns the exact raw byte array; body limit 256 KiB |
| `cloud/shared-notes-sync/src/sync/pushPersistence.ts` | `ac7d54f0ad9eb95ce95f17586bfb540a491885d3` | Semantic hash currently uses local recursive key sorting + JSON.stringify; no proven RFC 8785 profile/domain prefix |
| `cloud/shared-notes-sync/src/sync/pullPersistence.ts` | `ba542bac113cb39d481ef25b6685d14d966b7168` | One `PullCursorInvalidError` covers malformed length, unknown token, wrong scope and invalid stored sequence; no expiry branch in this service |
| `cloud/shared-notes-sync/src/index.ts` | `df17863e70c14f9720344ff9885dbc44891ed87c` | Push/Pull/challenge require explicit environment opt-ins; other `/v1/*` paths return disabled response |
| `cloud/shared-notes-sync/src/sync/httpHandlers.d1.test.ts` | `4a57879c7093d68e714847c73111c8126db41dbd` | Existing signed-request HTTP/D1 integration test file; suitable location for authenticated Push parser and cursor response cases |
| `cloud/shared-notes-sync/src/sync/pushPersistence.d1.test.ts` | `c5ea2c0bb3b919dd07e583ad4b97aa287bfd28e5` | Existing synthetic Push persistence integration tests |
| `cloud/shared-notes-sync/src/sync/pullPersistence.d1.test.ts` | `b65467b49590b5093be64eb4d5bad13b8094441a` | Existing synthetic Pull persistence integration tests |
| `cloud/shared-notes-sync/vitest.config.ts` | `3c758cccba57c9ed27a6288b3c2418084309b654` | Unit tests include `src/**/*.test.ts`, excluding `.d1.test.ts` |
| `cloud/shared-notes-sync/vitest.d1.config.ts` | `b938bf8f8359d867224e8ca76f5b8a3acdb4a73b` | D1 tests include `src/**/*.d1.test.ts`; Cloudflare Vitest plugin and migrations setup |
| `cloud/shared-notes-sync/package.json` | `df2d57d447419745b2dc170fc550dc4a2dbf8520` | Scripts: `test:unit`, `test:d1`, `test`; engines Node 24.18.x / npm 11.16.x |

## 3. Findings translated into concrete preparation

### PREP-01 — Reuse the strict JSON parser; integrate it at the authenticated Push boundary

Observed:
- `strictJson.ts` already rejects duplicate object keys at all depths and catches escaped-equivalent duplicate names after string decoding.
- `strictJson.test.ts` already covers the core parser behavior.
- `handlePush` in `httpHandlers.ts` currently decodes authenticated raw bytes with fatal UTF-8, then calls native `JSON.parse`.

Preparation:
- Future candidate: replace only the parsing step in `handlePush` with `parseStrictJson` after `authenticateProtectedRequest` succeeds.
- Preserve the exact authenticated `auth.request.rawBody`; do not re-read Request or reserialize it before authentication.
- Extend the existing D1 HTTP handler test rather than inventing a second HTTP test harness.
- Add HTTP negative cases for duplicate top-level key, nested duplicate key, escaped-equivalent duplicate, malformed UTF-8 and trailing content.
- For each rejected authenticated body, assert no rows or values changed in notes, operations, changes and conflicts.
- Preserve the unauthenticated-before-parser ordering and ensure responses do not echo submitted content.

Authorization: **NOT AUTHORIZED IN 40.18.12**. This is a future source-change candidate only.

### PREP-02 — Keep transport digest and semantic idempotency separate

Observed:
- `protectedRequest.ts` computes SHA-256 over the exact raw body bytes and authenticates that digest.
- `pushPersistence.ts` currently computes a semantic request hash from `canonicalJson(operation)`, whose implementation recursively sorts keys and uses `JSON.stringify`.
- The repository has D1 persistence tests but no separate canonicalization fixture package was found in the targeted search.

Preparation:
- Do not label the current helper RFC 8785/JCS.
- Before any semantic hash change, freeze the canonicalization profile in the governing contract through the separate approval gate.
- Then generate fixed synthetic fixtures with independent expected canonical UTF-8 bytes and SHA-256 oracle values.
- Extend `pushPersistence.d1.test.ts` for same operation ID/same semantic operation and same operation ID/changed semantic operation.
- Add parser-to-persistence integration assertions proving duplicate-key JSON is rejected before an operation record can be reserved.
- A browser/client implementation and second-runtime verification must be explicitly mapped; Worker-only tests cannot establish cross-runtime interoperability.

Authorization: **NOT AUTHORIZED**. Normative profile and independent review remain prerequisites.

### PREP-03 — Separate invalid cursor from genuine expiry

Observed:
- `pullPersistence.ts` does not implement an expiry policy; its current cursor exception represents invalid/missing/wrong-scope/corrupt cursor conditions.
- `httpHandlers.ts` maps that single exception to `410 CURSOR_EXPIRED` and advises staged full resync.

Preparation:
- The current source has no evidence-based way to claim an invalid token is expired.
- Future contract decision must define generic invalid cursor behavior, genuine expiry only if a real retention policy is approved, and service failure separately.
- Extend `httpHandlers.d1.test.ts` to assert malformed/unknown/wrong-device cursors never return an expiry signal or trigger resync guidance, after the normative error mapping is approved.
- Extend `pullPersistence.d1.test.ts` for malformed, unknown, cross-device and corrupt-sequence cases.
- Preserve the existing fail-closed behavior on D1 read failure; never translate storage errors into an empty page or cursor reset.

Authorization: **NOT AUTHORIZED**. Contract mapping remains gated.

### PREP-04 — Enrollment routes remain a separate gated package

Observed:
- `protectedRequest.ts` currently allowlists only Push and Pull targets.
- `index.ts` returns the disabled response for other `/v1/*` paths.
- The 40.18.8B assessment found the proposed approval and pending-status routes are not mounted.

Preparation:
- No route addition, target allowlist expansion, signing semantics or enrollment state mutation is part of this preparation.
- Future R-04 requires coordinated normative contract amendment, exact route/signature vectors, D1 state/capacity race design and a separate Founder authorization of the exact source file map.
- Continue to verify that no route is accidentally exposed by the preparation work.

Authorization: **NOT AUTHORIZED**.

### PREP-05 — Conflict resolution remains a separate gated package

Observed:
- Current Push persistence can create conflict records for stale-version mutations.
- The inspected current HTTP adapter has no conflict-resolution endpoint.

Preparation:
- Do not add a route or infer KEEP_LOCAL / KEEP_HUB / MERGE semantics from the proposal alone.
- Future R-05 needs normative route/schema/idempotency rules and atomic conflict + note + operation/idempotency + Change Log semantics, backed by D1 concurrency and rollback tests.

Authorization: **NOT AUTHORIZED**.

## 4. Exact future test map

| Work package | Existing test file to extend | Unit test file | Minimum assertions |
|---|---|---|---|
| R-01 strict parsing | `src/sync/httpHandlers.d1.test.ts` | `src/security/strictJson.test.ts` | duplicate keys at every depth; escaped-equivalent key; malformed UTF-8; trailing bytes; authenticated parse ordering; zero D1 mutation |
| R-02 semantic canonicalization | `src/sync/pushPersistence.d1.test.ts` | New canonicalization unit test only if an approved module is introduced | exact bytes/digest; property-order equivalence; whitespace transport-vs-semantic distinction; null/omitted; Unicode/numbers; same-ID replay and changed-body rejection |
| R-03 cursor taxonomy | `src/sync/httpHandlers.d1.test.ts`, `src/sync/pullPersistence.d1.test.ts` | Add parser tests only if query parser is extracted | invalid/wrong-scope vs actual expiry; service outage; no invalid-cursor resync; no data/cursor mutation on rejection |
| R-04 enrollment | Existing enrollment unit/D1 tests to be identified at authorization time | To be determined after contract closure | route target binding; tuple binding; signature tampering; approval race/capacity; zero mutation on reject |
| R-05 conflict resolution | Existing Push D1 suite plus a new route suite only if approved | To be determined after contract closure | request idempotency; stale expected version; lost response retry; concurrent resolution; atomic rollback and audit/change log |

Do not create duplicate `httpHandlers.test.ts`, `pushPersistence.test.ts` or `pullPersistence.test.ts` files without first checking current conventions. The repository already has the relevant `.d1.test.ts` integration suites.

## 5. Proposed future test execution sequence

Execution is not part of this preparation. After a separately authorized code change, the candidate commands are:

1. From `cloud/shared-notes-sync`: `npm run test:unit`.
2. From `cloud/shared-notes-sync`: `npm run test:d1`.
3. From `cloud/shared-notes-sync`: `npm test` as the combined package gate.
4. Add cross-runtime vector execution only after the browser/client harness and independent oracle are identified.
5. Add D1 race/fault-injection tests only in isolated synthetic local D1; do not use deployed data or production endpoints.

A successful local Vitest run would not by itself prove deployed Cloudflare configuration, multi-isolate concurrency, external edge controls, independent cryptographic interoperability or production security.

## 6. Dependency order and stop conditions

1. R-01 parser integration and zero-mutation tests can be prepared as a candidate, but source implementation still requires a separate exact-file authorization.
2. R-02 semantic hash change is blocked until the normative canonicalization contract and independent vectors are approved.
3. R-03 response mapping is blocked until the normative cursor error contract is approved.
4. R-04 is blocked until C-01/C-03 are independently reviewed and both governing contracts are amended together.
5. R-05 is blocked until C-06 is independently reviewed, the route/schema is normative, and D1 atomicity/concurrency design is accepted.

Stop if source SHAs changed, test fixtures require non-synthetic data, any route becomes enabled, a test needs real credentials/keys, a migration would touch remote data, or a proposed fix depends on an unapproved contract interpretation.

## 7. Unchanged security boundaries

- Synthetic-only data.
- No endpoint activation or deployed endpoint calls.
- No E2EE activation or key/secret provisioning.
- No real-data synchronization.
- No remote D1 migration or production mutation.
- No AWS/Cloudflare provisioning, edge policy changes or deployment.
- No changes to either normative contract.
- No source or test code changes in 40.18.12.
- No runtime tests run or claimed PASS.
- Independent review remains pending; skipping reviewer intake did not waive it.

## 8. Gate result

- Read-only source inventory: **COMPLETE**.
- Existing parser/test reuse map: **COMPLETE**.
- Existing D1 test-suite map: **COMPLETE**.
- Exact future test sequence: **PREPARED; NOT EXECUTED**.
- Source/test implementation: **NOT STARTED / NOT AUTHORIZED**.
- Normative contract amendment: **NOT AUTHORIZED**.
- Independent security approval: **PENDING**.
- Phase 1 exit: **BLOCKED**.

**Final status: INTERNAL REMEDIATION PREPARATION COMPLETE — READ-ONLY — SYNTHETIC-ONLY — NO SOURCE CHANGE — NO TEST RESULT CLAIMED — PHASE 1 BLOCKED.**
