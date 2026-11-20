# MysticOS Shared Notes — Cross-Runtime API & Crypto Vector Specification 40.18.1-V

- Status: **VECTOR SPECIFICATION COMPLETE — EXECUTABLE FIXTURES / INDEPENDENT VERIFICATION PENDING**
- Date: 2026-11-20
- Branch: `main`
- Parent: [40.18.1-R Contract Reconciliation Proposal](./SHARED_NOTES_API_CRYPTO_CONTRACT_RECONCILIATION_PROPOSAL_40_18_1_R.md)
- Review: [40.18.1 API/Crypto Contract Review](./SHARED_NOTES_API_CRYPTO_CONTRACT_REVIEW_40_18_1.md)
- Scope: define the shared fixture inventory, byte-level oracle format, negative vectors and independent verification protocol for C-01 through C-07
- Boundary: documentation only; no executable tests, source changes, schema changes, key provisioning, routes, secrets or deployment

## 1. Gate and normative status

This document turns the vector requirements in 40.18.1-R into a concrete test-package specification. It does **not** claim that executable fixtures, expected hashes, signatures, or independent runtime results have already been generated.

The vector package is gated on explicit owner/security approval of 40.18.1-R. Until that approval:
- all canonicalization and wire rules below are proposed test targets, not active normative contract changes;
- no source implementation may treat a passing local-only test as approval;
- no production or real Hub private key may be used;
- only public deterministic fixtures or disposable non-production keys may be used.

**40.18.1-V disposition: SPECIFICATION COMPLETE — FIXTURE GENERATION AND TWO-RUNTIME VERIFICATION NOT STARTED / NOT PASSED.**

## 2. Package layout and fixture schema

The future version-controlled fixture package should use this layout:

```text
shared-notes-contract-vectors/
  README.md
  manifest.json
  common/
    identifiers.json
    timestamps.json
    public-jwks.json
  enrollment/
    bootstrap-proof.json
    pair-proof.json
    pending-status.json
    approval-route.json
    receipt-v2.json
  request-auth/
    push-body.json
    pull-empty-body.json
    protected-request.json
  push/
    create-operation.json
    update-operation.json
    delete-operation.json
    restore-operation.json
    malformed-and-identity-cases.json
  cursor/
    classification.json
  conflict/
    keep-hub.json
    keep-local.json
    merge.json
    concurrency-cases.json
  state/
    transition-matrix.json
  results/
    oracle-results.json
    runtime-a.json
    runtime-b.json
```

Each fixture record MUST contain:
- stable `vectorId` and `vectorVersion`;
- protocol/contract revision and canonicalization identifier;
- exact input values as JSON or exact UTF-8 source text;
- exact bytes as lowercase hex for every signed/hashed input;
- expected digest as lowercase hex, where applicable;
- expected signature encoding and verification result, where applicable;
- expected HTTP status/error code or state transition;
- expected mutation count (zero for every rejected request);
- provenance: generator name/version, runtime name/version, date and reviewer;
- a statement whether the expected value is an independently calculated oracle or a result emitted by an implementation under test.

No fixture may use placeholders such as `<uuid>`, `<digest>`, or `<signature>` in its executable input. Values must be fixed literals. Secrets and real user content are prohibited.

## 3. Shared deterministic constants

Use these fixed identifiers across the initial fixture set unless a test intentionally varies one field:

| Name | Fixture value |
|---|---|
| workspace A | `11111111-1111-4111-8111-111111111111` |
| workspace B | `22222222-2222-4222-8222-222222222222` |
| device A | `aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa` |
| device B | `bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb` |
| pending device A | `cccccccc-cccc-4ccc-8ccc-cccccccccccc` |
| pairing session A | `dddddddd-dddd-4ddd-8ddd-dddddddddddd` |
| pairing request A | `eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee` |
| operation A | `99999999-9999-4999-8999-999999999999` |
| note A | `88888888-8888-4888-8888-888888888888` |
| conflict A | `77777777-7777-4777-8777-777777777777` |
| resolution request A | `66666666-6666-4666-8666-666666666666` |
| resolution operation A | `55555555-5555-4555-8555-555555555555` |
| fixed timestamp | `2026-11-20T00:00:00.000Z` |
| fixed Unix timestamp | `1795132800` |

These are synthetic test constants, not reserved production IDs. Test harnesses must reset their isolated database between mutation tests.

## 4. Vector catalog

### V-01 — Approval route target binding (C-01)

Positive:
- Method: `POST`
- Exact target: `/v1/devices/cccccccc-cccc-4ccc-8ccc-cccccccccccc/approve`
- Body contains exactly `schemaVersion`, `requestId`, `expectedFingerprintSha256`, `confirmation` as specified in Enrollment Protocol §4.3.
- The signed request canonical bytes must include the exact path above.

Negative variants:
1. Keep signature but change target ID to device B.
2. Put `deviceId` or `pendingDeviceId` in the body.
3. Use a pending target belonging to workspace B.
4. Use a target that is no longer pending.

Oracle: positive request authenticates the intended path; each negative request fails before state mutation. Record exact status/code after owner-approved contract mapping.

### V-02 — Push semantic operation canonicalization (C-02)

Positive CREATE fixture input:

```json
{
  "operationId": "99999999-9999-4999-8999-999999999999",
  "schemaVersion": 1,
  "workspaceId": "11111111-1111-4111-8111-111111111111",
  "deviceId": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "entityType": "note",
  "entityId": "88888888-8888-4888-8888-888888888888",
  "operation": "CREATE",
  "baseVersion": null,
  "createdAt": "2026-11-20T00:00:00.000Z",
  "payload": {
    "kind": "CREATE",
    "note": {
      "id": "88888888-8888-4888-8888-888888888888",
      "title": "Vector title",
      "content": "Synthetic vector body"
    }
  }
}
```

Required positive variants:
- same object with reordered properties at every object depth;
- same object with different insignificant JSON whitespace;
- UPDATE with title only;
- UPDATE with content only;
- DELETE with fixed `deletedAt`;
- RESTORE with exact empty payload object.

Required negative variants:
- duplicate `operationId` member in raw JSON;
- unknown top-level and nested member;
- omitted optional UPDATE field vs explicit null;
- missing both UPDATE changes;
- mismatched `operation` and `payload.kind`;
- `baseVersion` as 1.5, -1, exponent notation, unsafe integer or string;
- invalid timestamp grammar;
- invalid Unicode surrogate sequence;
- workspace/device alteration under same operation ID.

Oracle requirements:
- canonicalization ID exactly `mysticos-push-operation-jcs-v1`;
- JCS UTF-8 bytes for the complete validated operation;
- hash input is ASCII prefix `MYSTICOS-PUSH-OPERATION-CANONICAL-V1`, one LF byte `0a`, then the JCS bytes, with no trailing LF;
- SHA-256 over those exact bytes;
- property order and insignificant whitespace variants produce identical semantic bytes/digest;
- semantic changes produce a different digest;
- duplicate-member inputs are rejected before a semantic object/digest exists.

The expected canonical byte hex and digest are intentionally left unfilled in this specification. They must be generated by an independent RFC 8785 implementation and cross-checked before the vector package is considered executable.

### V-03 — Raw transport body digest (challenge binding)

Required fixtures:
- exact compact JSON bytes for V-02 CREATE envelope;
- semantically identical pretty-printed JSON bytes;
- semantically identical JSON with different property order;
- empty byte array for Pull.

Oracle:
- body digest is SHA-256 over exact received bytes before parsing;
- compact, pretty and reordered bodies have different transport digests even when they represent the same semantic operation;
- Pull digest is SHA-256 of zero bytes;
- downstream parser consumes the exact byte array already authenticated;
- a body altered after challenge issuance fails authentication and performs zero note mutations.

Each fixture must include raw UTF-8 body hex and expected lowercase SHA-256 digest. Do not substitute a hash of parsed/re-serialized JSON.

### V-04 — Pending-status signed identifier tuple (C-03)

Positive exact target:

```text
/v1/devices/enrollment-status?deviceId=cccccccc-cccc-4ccc-8ccc-cccccccccccc&pairingRequestId=eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee&pairingSessionId=dddddddd-dddd-4ddd-8ddd-dddddddddddd
```

The canonical signed request bytes are the exact protocol prefix, LF, `GET`, LF, exact target above, LF, fixed Unix timestamp `1795132800`; no trailing LF.

Negative variants:
- mutate each one of the three IDs separately;
- swap query order;
- duplicate one query parameter;
- add an unknown parameter;
- percent-encode UUID characters;
- use a valid signature generated for a different pending device tuple.

Oracle: only the exact positive tuple may return that pending request's state. All negative cases return the same non-disclosing auth failure and no state mutation.

### V-05 — Push principal binding (C-04)

Use V-02 operation with top-level workspace A and authenticated principal `(workspace A, device A)`.

Positive: envelope and every operation bind to workspace A/device A.

Negative cases:
1. top-level workspace B;
2. one operation workspace B;
3. one operation device B;
4. two operations with mixed workspace IDs;
5. two operations with mixed device IDs;
6. authenticated device becomes revoked before protected handler authorization.

Oracle: the entire batch is rejected before per-operation processing; no note projection, Change Log, operation idempotency record or partial outcome is committed. Distinguish authentication rejection from schema/business rejection in the expected result record.

### V-06 — Cursor classification (C-05)

Fixtures:
- absent cursor for initial Pull;
- well-formed valid cursor scoped to workspace A/device A;
- malformed encoding;
- syntactically valid but unknown cursor;
- known cursor scoped to workspace B;
- known cursor scoped to another device;
- recognized cursor expired under a future, separately approved retention policy;
- cursor store unavailable.

Oracle mapping under the proposed taxonomy:
- initial/valid: normal Pull behavior;
- malformed/unknown/wrong-scope: `400 CURSOR_INVALID`, no resync;
- recognized and genuinely expired: `410 CURSOR_EXPIRED`, resync only if the independently gated recovery protocol is enabled;
- storage failure: `503 HUB_UNAVAILABLE`, retry only.
- In the current no-expiry Pilot, no fixture may expect 410.

Every error case must assert local notes, Outbox, conflicts and last-known-good cursor remain unchanged.

### V-07 — Conflict resolution (C-06)

Use fixed conflict A, expected server version 7, request A and resolution operation A.

Positive fixtures:
- `KEEP_HUB` with no resolution operation ID or merged content;
- `KEEP_LOCAL` with resolution operation ID and preserved candidate;
- `MERGE` with resolution operation ID and explicit merged content.

Negative/concurrency fixtures:
- same request ID with changed choice;
- same request ID with changed merged content;
- same request ID with changed expected version;
- duplicate request replay after simulated lost response;
- two simultaneous resolutions of one conflict;
- note version changes from 7 before transaction commit;
- injected failure between each logical persistence write;
- second request ID attempts to resolve already resolved conflict.

Oracle:
- replay of identical request returns immutable original result;
- request ID reused with changed canonical digest yields `409 IDEMPOTENCY_KEY_REUSE`;
- exactly one resolution may commit;
- KEEP_LOCAL/MERGE create exactly one new operation and one corresponding note/Change Log mutation;
- KEEP_HUB creates no note operation;
- any failure before commit leaves the conflict unresolved and no partial note/idempotency writes.

### V-08 — Four-layer state machine (C-07)

Test every transition in the 40.18.1-R state table, including:
- allowed forward transitions;
- all terminal-state reactivation attempts;
- expiry vs approval race;
- rejection vs approval race;
- duplicate pairing request replay;
- revoked device reactivation attempt;
- local `outcome_unknown` attempting protected sync;
- local stale `approved` cache after Hub revocation.

Oracle: Hub authorization is authoritative; local cache alone never authorizes protected operations; no terminal session/device state reopens.

## 5. Cryptographic signature fixtures

Signature fixtures must use deterministic public test material with documented provenance. The fixture generator may use a fixed published test private key only if it is explicitly test-only and never accepted by any deployed environment. Alternatively, the package may record one generated disposable keypair as fixture data and publish only its public JWK and test signature.

For every signature fixture publish:
- public JWK with exactly `kty`, `crv`, `x`, `y`;
- exact canonical message bytes and hex;
- signature as 64-byte IEEE P1363 `r || s`, base64url without padding;
- decoded signature hex and length;
- independent WebCrypto verification result;
- negative tests for changed message, changed key, malformed base64url, wrong length, out-of-range scalar and DER-vs-P1363 confusion.

Do not assume deterministic ECDSA output. Once a signature fixture is published, freeze the exact bytes as a test fixture; production ECDSA may produce different valid signatures for the same message.

## 6. Two-runtime verification protocol

Minimum independent implementations:
- Runtime A: browser-compatible Web Crypto implementation used by the client.
- Runtime B: an independently implemented server-side runtime/library compatible with the actual Worker runtime.

For each vector:
1. Both runtimes load the same checked-in fixture file.
2. Both compute canonical bytes and digest independently.
3. Both verify the fixed public signature independently where applicable.
4. Both produce the same expected status/error classification and state-machine outcome.
5. Results are emitted into separate immutable result files with runtime/library versions and environment metadata.
6. A reviewer compares both outputs to the independent oracle; one implementation must not generate expected output and then test itself against that output.

A local unit test, one runtime invoked twice, or a client/server pair sharing the same canonicalization helper is not independent interoperability evidence.

## 7. Transaction and zero-mutation assertions

For every rejected request, assert more than the HTTP status. Snapshot before and after:
- note projection rows and versions;
- Change Log rows/cursors;
- operation idempotency rows;
- conflict records and resolution status;
- enrollment/session/device states;
- signing-job/outbox rows where applicable.

The test must prove the expected zero-mutation or exactly-one-atomic-commit invariant. Include concurrent requests and injected failures at transaction boundaries. In-memory mocks alone are insufficient evidence for D1 transaction/concurrency behavior; use an isolated disposable D1 test database when that implementation gate is reached.

## 8. Completion checklist

- [ ] Owner/security reviewer explicitly approves 40.18.1-R.
- [ ] All proposed wire rules are incorporated into both normative contract documents in one coordinated revision.
- [ ] Fixture package is committed with fixed literal inputs and exact byte hex.
- [ ] Independent oracle values (canonical bytes, SHA-256 digests, signature bytes) are published.
- [ ] Runtime A results are committed.
- [ ] Runtime B results are committed independently.
- [ ] All positive and negative vectors pass in both runtimes.
- [ ] D1 concurrency/atomicity tests pass on an isolated disposable database.
- [ ] Existing persisted idempotency/state compatibility is reviewed.
- [ ] Security reviewer signs off on the results and owner authorizes the next implementation gate.

## 9. Explicit non-authorization

This specification does not authorize source implementation, route creation/enabling, D1 migration, test deployment, production key generation, trust-anchor pinning, provider credentials, cloud provisioning, real-data sync, E2EE activation or any change to the synthetic-only boundary.

## 10. Gate disposition

**40.18.1-V: SPECIFICATION COMPLETE — EXECUTABLE VECTOR PACKAGE AND INDEPENDENT RESULTS PENDING — PHASE 1 EXIT NOT MET.**

The next permissible step is owner/security review of 40.18.1-R and this vector specification. After approval, the two governing contracts may be amended together and the executable fixture package may be generated in an isolated test environment.
