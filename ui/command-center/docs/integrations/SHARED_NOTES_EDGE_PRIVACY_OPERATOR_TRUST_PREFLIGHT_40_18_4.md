# MysticOS Shared Notes — Edge, Privacy & Operator Trust Preflight 40.18.4

- Status: **READ-ONLY PREFLIGHT COMPLETE — EDGE POLICY / PRIVACY EVIDENCE / TRUST PROVISIONING NOT VERIFIED — ENDPOINT OPT-IN BLOCKED**
- Date: 2026-11-20
- Branch: main
- Scope: browser origin/CORS, OPTIONS, edge abuse controls, request resource limits, privacy-safe logs, bootstrap capability custody, Hub receipt signer and trust-anchor provisioning, operator evidence and incident readiness.
- Inputs: [API Contract](./SHARED_NOTES_API_CONTRACT.md), [Enrollment Protocol](./SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md), [Implementation Plan](./SHARED_NOTES_IMPLEMENTATION_PLAN.md), [Phase 1 Baseline](./SHARED_NOTES_PHASE1_EXIT_READINESS_BASELINE_40_18.md), [40.18.3 Threat Review](./SHARED_NOTES_TWO_ADMIN_ENROLLMENT_THREAT_REVIEW_40_18_3.md).
- Boundary: documentation/read-only review. No Worker code/config, WAF rule, origin allowlist, secret, key, trust anchor, D1 migration, route flag or deployment was changed.

## 1. Gate decision

**40.18.4: REVIEW COMPLETE — DESIGN REQUIREMENTS IDENTIFIED — DEPLOYED EDGE CONTROLS, PRIVACY REDACTION PROOF AND OPERATOR TRUST CUSTODY EVIDENCE ARE NOT VERIFIED — PHASE 1 EXIT BLOCKED.**

Repository evidence records a fail-closed Worker preflight: disabled challenge/pair/Push/Pull routes return 503 HUB_ENDPOINT_NOT_ENABLED without D1 access; an untrusted-origin OPTIONS request receives no CORS allow headers and does not touch D1. These are regression-test claims recorded in the implementation plan, not proof of a deployed Cloudflare policy or an independently rerun test in this review.

The contract specifies a 256 KiB maximum raw request body, challenge-bound exact-body SHA-256, and an atomic per-device challenge issuance cap of fewer than 20 records in a rolling 60-second window. The protocol explicitly says this per-device cap is not an IP/global abuse shield. Edge/IP protection, approved origins, platform resource limits and deployed configuration evidence remain missing.

## 2. Origin, CORS and browser boundary

### Current documented behavior
- No production client origin has been identified or allowlisted.
- Untrusted-origin OPTIONS preflight is expected to receive no Access-Control-Allow-Origin, Access-Control-Allow-Credentials, Access-Control-Allow-Methods or Access-Control-Allow-Headers and must not touch D1.
- The routes remain disabled by default; a deny-by-default preflight test does not establish a production CORS configuration.

### Required policy before any browser route opt-in
1. Inventory exact HTTPS origins per environment (local development, staging, production); name the owner and verification evidence for each. No wildcard and no arbitrary Origin reflection.
2. Return an explicit allow-origin value only for exact allowlisted origins. If credentials are not required, do not emit Access-Control-Allow-Credentials. If ever required, specify the exact credential model and exact origin; wildcard is forbidden.
3. Allow only required methods and headers after the signed-request contract is frozen. Handle OPTIONS without authentication only as a preflight response; it must never mutate D1 or reveal workspace/device state.
4. Add Vary: Origin when response selection depends on Origin. Ensure error responses and cached responses do not leak an allow-origin decision across origins.
5. Reject unexpected/malformed Origin values and test absent, null, opaque, duplicate, mixed-case, alternate-port, HTTP, subdomain-lookalike and hostile origins.
6. CORS is a browser response-reading policy, not authentication, authorization or a substitute for CSRF protection. Protected routes still require the device proof; do not add ambient cookie authorization.
7. Define non-browser clients separately; they do not gain authority from Origin or CORS.

### Required negative/positive test matrix
| Case | Expected result | D1 / side-effect requirement |
|---|---|---|
| Exact approved origin, allowed preflight | Exact origin and only required methods/headers | No D1 access |
| Unknown / hostile origin | No CORS allow headers; fail closed | No D1 access |
| Missing or null Origin | No implicit browser trust; route policy explicit | No preflight mutation |
| Origin suffix/prefix/lookalike | Reject | No D1 access |
| Disallowed method/header | Preflight denied | No D1 access |
| OPTIONS with forged auth headers | Preflight only; no protected operation | No D1 access |
| Error response after allowed origin | Same exact-origin policy, no wildcard | No data leakage |

## 3. Edge abuse controls and resource exhaustion

### Existing application-level controls (not edge proof)
- Device challenge store documents an atomic per-device cap of fewer than 20 challenge records created in the preceding 60 seconds.
- Pair/bootstrap protocol describes random 32-byte capabilities, single use, short expiry, proof-of-possession, attempt limits and no raw-code logging.
- API contract specifies 256 KiB maximum request body, bounded note fields/batches/pages and challenge expiry/replay checks.
- The challenge cap does not protect unauthenticated traffic by source IP, distributed botnets, capability guessing before identity binding, or edge/Worker CPU and concurrency.

### Required Cloudflare edge policy
Before any endpoint opt-in, an operator/security-approved ruleset must cover at minimum:
- Bootstrap and pairing claim attempts: source-IP and route-specific rate limits, burst/window, challenge/capability failure behavior, temporary mitigation and alert thresholds.
- Challenge issuance: source-IP plus device/workspace dimensions where safely available; do not trust client-supplied device IDs until cryptographically authenticated.
- Push/Pull: per-IP and authenticated device limits, batch/page limits, concurrency/CPU budget, timeout and overload behavior.
- Enrollment status and fingerprint/list reads: per-device and source-IP quotas to prevent enumeration and polling abuse.
- Signer gateway: per-caller, per-key and per-purpose quotas, concurrency cap, payload limit, timeout, circuit breaker and alerting.
- DDoS/WAF/custom rules and managed protections, with documented exceptions and a safe rollback path.

Do not use an in-Worker counter or a feature flag as a substitute for edge enforcement. Treat CF-Connecting-IP as trustworthy only at the Cloudflare edge; never use a client-supplied X-Forwarded-For or similar header as identity. Record ruleset IDs, rule versions, environment, effective timestamp, owner, alert destination and tested rollback procedure.

### Request parsing and compute limits
- Enforce the 256 KiB limit against exact raw bytes before JSON parsing; reject over-limit requests with 413 REQUEST_TOO_LARGE and do not parse/partially process them.
- Stream/read the body with a hard cap; do not trust Content-Length alone, since it may be absent or misleading. Abort once the cap is exceeded.
- Hash the exact raw body bytes for challenge binding before parsing; downstream code must consume the same authenticated byte array and must not re-read or substitute the body.
- Bound JSON depth, array/object cardinality, string lengths, UTF-8 decoding behavior and duplicate-key handling; reject malformed UTF-8/JSON and ambiguous duplicate keys.
- Bound per-request D1 statements/batches, CPU, memory, concurrency, execution time and signer calls. Define overload responses and retry semantics that do not mutate state.
- Enforce D1 atomic quotas for state integrity in addition to edge throttling; neither layer replaces the other.
- Verify actual platform limits against the chosen Cloudflare plan/runtime and retain evidence; do not assume local test limits equal deployed limits.

## 4. Privacy-safe logging and telemetry

### Never log
- Raw bootstrap or pairing codes, decoded capability bytes, pairing nonces, authorization headers, device signatures, challenge nonces, private keys, CryptoKey/provider handles, DEKs or secret configuration.
- Note title/content, plaintext snapshots, encrypted payloads/ciphertext unless a separately approved diagnostic design proves necessity (default is no payload logging).
- Full request/response bodies, raw canonical proof strings, raw public-key JWKs or full fingerprints in general-purpose logs.
- User-controlled values without length limits and safe encoding; avoid logging raw Origin, query strings or arbitrary headers where they may carry identifiers/capabilities.

### Allowlisted operational fields
- Stable event name and schema version; environment and service/component; route template (not raw path); outcome class/code; server timestamp and bounded duration.
- Correlation/request ID generated or validated server-side; pseudonymous device/workspace reference only when operationally necessary and access-controlled.
- Rate-limit bucket/rule identifier and decision; body-size bucket rather than body; signer job ID, key ID, purpose, digest and provider correlation ID where permitted.
- Actor/target identifiers and state transition belong in a separately access-controlled audit ledger, not general application logs. Keep audit event privacy requirements aligned with 40.18.3.

### Required verification
1. Create synthetic canary values for every forbidden category and send them through success, validation error, auth failure, exception, timeout, retry and signer failure paths.
2. Inspect Worker logs, edge/WAF logs, tracing, exception reports, analytics, D1 diagnostic output and signer/provider logs; assert no canary appears.
3. Test CR/LF, Unicode, long strings and header/query injection to prevent log forging and unbounded log volume.
4. Verify retention, access roles, export controls, redaction at ingestion and deletion/incident handling with the actual logging vendor/configuration.
5. Preserve test output and redaction policy version. A written prohibition without automated canary tests is not evidence of privacy-safe logging.

## 5. Bootstrap capability and operator custody

- Bootstrap capability must be generated using a cryptographically secure random source with the protocol's 32-byte entropy; only a one-way digest is persisted. Raw value is displayed/transferred once through an owner-approved secure channel and never placed in Git, issue text, chat logs, analytics or routine operator logs.
- Name the authorized issuer, recipient, delivery channel, expiry, one-time consumption evidence, revocation procedure, and incident contact before issuing any real capability.
- Separate staging and production capabilities and environments. Do not reuse a synthetic fixture as a production secret.
- Operator runbook must cover wrong recipient, accidental disclosure, suspected compromise, expired capability, lost delivery, replay, failed bootstrap and cleanup. On suspected disclosure, revoke/expire and investigate; do not merely rotate a client-side display.
- Bootstrap issuance must be dual-controlled operationally even though the two-device membership policy itself has no admin quorum. Record issuer/approver identities in the restricted operator audit without recording the capability.
- No bootstrap capability has been generated or provisioned by this review.

## 6. Hub receipt signer and trust-anchor provisioning

### Required signer boundary
- Dedicated P-256 ECDSA signing key, non-exportable HSM/KMS custody or a separately reviewed isolated signer; never place private key in Git, Worker variables, D1, browser storage or logs.
- Worker-to-signer channel must authenticate exact Worker service/environment identity with narrowly scoped workload identity or equivalent. TLS, network location, CORS or caller-supplied role claims alone are not authorization.
- Signer allowlists exact receipt purposes, schema/protocol versions, key IDs and canonical claim schema. No arbitrary-byte signing endpoint and no caller-selected algorithm.
- Signer validates job ID + canonical digest idempotency, key state, caller identity, payload size, rate/concurrency limits and bounded execution. Worker independently validates returned key ID, algorithm, digest binding and 64-byte P1363 signature.
- D1 signing-job/outbox workflow must not hold a transaction open during remote signing. No receipt becomes authorizing until signed envelope is verified and durably committed. Signing failure remains non-authorizing and triggers bounded retry/alert.
- Separate key administration from Worker invocation. Key create/activate/disable/rotate/revoke requires audited operator workflow and two-person operational approval.

### Trust anchor
- The client trust anchor must be delivered in an independently authenticated application release or equivalent out-of-band trusted channel. A key returned by the Hub cannot establish its own trust.
- Pin complete canonical manifest and constrain key ID, algorithm, curve, validity, status and rotation predecessor/sequence. Unknown, expired, revoked, mismatched or rolled-back keys fail closed.
- Define overlap and emergency revocation only after client protocol supports multiple keys; current documented client implementation is a singleton and does not implement overlap.
- Record key custodian, environment, HSM/KMS resource identity, key version, access policy, rotation/revocation contacts, backup/recovery constraints and evidence of a test signature verified by an independently pinned client.
- Current repository evidence says BUNDLED_HUB_TRUST_ANCHOR remains null; no real key/fingerprint has been supplied or provisioned. Signer workflow is a design, not an implemented trust service.

## 7. Operator readiness and incident evidence

Before any endpoint flag is considered, the owner/security packet must include:
1. Exact origin inventory and owner approval per environment.
2. Cloudflare WAF/rate-limit ruleset IDs, rule definitions, thresholds, action, exceptions, alert routes and rollback evidence.
3. Verified platform body/CPU/time/concurrency limits and request-size negative-test output.
4. Automated log-redaction canary report and approved retention/access policy.
5. Bootstrap issuer/recipient/delivery/cancellation runbook, with no raw capability in evidence.
6. Signer architecture review, workload identity proof, key-custody attestation, allowed-purpose policy and failure/replay tests.
7. Independent trust-anchor release verification, key-state/rotation/revocation runbook and incident contacts.
8. Incident playbooks for leaked pairing/bootstrap code, WAF false positive, origin compromise, signing-key compromise, log disclosure, rate-limit outage and emergency endpoint disablement.
9. Named operational owner, security approver, service owner, on-call contact, change record, review date and rollback decision authority.

## 8. Gap register

| ID | Gap | Current evidence | Required closure |
|---|---|---|---|
| E-01 | Exact origin inventory / allowlist | No production origin approved | Owner-signed origin matrix and exact-origin tests |
| E-02 | CORS negative behavior | Fail-closed untrusted OPTIONS test recorded | Rerun tests plus deployed policy evidence; CORS is not auth |
| E-03 | Edge/IP abuse controls | Design requirements; device-level challenge cap only | WAF/rate-limit rules, thresholds, alerts and rollback evidence |
| E-04 | Body/compute exhaustion | 256 KiB contract and bounded parsing requirements | Raw-byte streaming cap plus deployed CPU/time/concurrency proof |
| E-05 | Privacy-safe logging | Prohibitions documented; redaction not verified | Canary tests across all log sinks and retention/access review |
| E-06 | Bootstrap custody | Protocol design only; no real capability | Named operator, secure delivery, revocation and audit runbook |
| E-07 | Hub signer custody | Architecture design only; no signer implementation | Independent signer/workload identity/custody review and tests |
| E-08 | Trust anchor | Bundled anchor null; no real pin provisioned | Independently pinned release manifest and lifecycle evidence |
| E-09 | Operator incident readiness | No approved live operational packet | Named owners, alerts, incident contacts and rollback drills |

## 9. Explicit non-authorization

This preflight does not authorize origin allowlisting, CORS enablement, WAF/rate-limit changes, Worker flag changes, endpoint activation, bootstrap/pairing capability generation, signer deployment, key generation/provisioning, trust-anchor pinning, D1 migration, Cloudflare/AWS deployment, real-data processing or production synchronization.

## 10. Gate disposition

**40.18.4: DOCUMENTATION PREFLIGHT COMPLETE — EDGE CONFIGURATION / LOG REDACTION / OPERATOR CUSTODY EVIDENCE NOT VERIFIED — PHASE 1 EXIT AND ENDPOINT OPT-IN BLOCKED.**

Next independent documentation gate: 40.18.5 — UX and cross-machine acceptance review. All endpoint and real-data restrictions remain unchanged.