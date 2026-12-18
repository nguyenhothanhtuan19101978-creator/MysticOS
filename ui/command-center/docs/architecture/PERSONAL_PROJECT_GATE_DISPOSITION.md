# Personal Project — Governance Gate Disposition

**Decision date:** 2026-12-18  
**Repository:** `nguyenhothanhtuan19101978-creator/MysticOS`  
**Branch at decision:** `main`  
**Reviewed HEAD:** `c7112665b4f25f10d880bbb9400960ae399b0733`

## 1. Owner declaration and scope

The project owner has declared that MysticOS is a personal project under their sole ownership and operation, and that no separate corporate constituting instrument or independent enterprise D16 approval package exists outside the repository. This record adopts that declaration as the project's operating-scope decision. It is not a legal opinion, an external title search, or a claim about any third-party entity.

This is an additive current disposition. Historical continuity/audit records are retained as evidence of the earlier enterprise-governance assumption; they are not rewritten. From this decision date, the statuses below govern the active personal-project scope for the identifiers expressly listed. No other G0, G1, EP, CB, RQ, installer, production, or XOSOMB-local decision is changed by implication.

## 2. Active gate disposition

| Gate | Earlier recorded state | Current personal-project state | Boundary |
|---|---|---|---|
| G0-05 | OPEN — HARD BLOCKER | **N/A — PERSONAL PROJECT** | A separate corporate constituting instrument, issuer mandate, and enterprise authority chain are not project prerequisites under the owner-declared sole-owner model. This is not a PASS and does not assert that a legal instrument exists or is absent outside the project. |
| MysticOS governance D16 (isolated-staging authorization) | NOT GRANTED | **N/A — PERSONAL PROJECT** | Multi-party enterprise staging approval and independent service-owner sign-offs are not adopted for owner-operated personal development/testing. The owner may define and authorize the local test scope. This does not itself authorize public exposure, production deployment, or access to third-party systems. |
| AT-01–AT-10 as enterprise assurance/independent-approval gates | NOT_RUN / BLOCKED_NOT_AUTHORIZED | **N/A — PERSONAL PROJECT (enterprise gate framework)** | The formal enterprise evidence packages, independent approver roles, and governance acceptance regime are not applicable. N/A is not a test PASS and does not erase relevant engineering requirements described below. |

**Namespace boundary:** this disposition applies only to MysticOS governance D16. The XOSOMB archive-provider register's local D16 key (operational owner and alert destinations) is a separate item and is unchanged.

## 3. Technical controls retained for Reality Proof

The AT catalogue contains technical control objectives as well as enterprise evidence/approval prerequisites. The enterprise gate status is N/A; the following engineering behaviors remain active where they apply to the Reality Proof slice:

| Catalogue reference | Project-level technical requirement retained |
|---|---|
| AT-01 — Object scope enforcement | The verifier uses the configured server-side target; the Council bridge accepts only an empty request object and rejects caller-supplied target/resource selectors. |
| AT-02 — Provenance and integrity binding | A real verification must validate the attestation signature, artifact digest/integrity, nonce, exact target URL, timestamp/freshness, and independently pinned expected fingerprint. A successful HTTP response alone is insufficient. |
| AT-03 — Role separation and mandate lifecycle | Independent enterprise approvers are N/A. Key custody separation remains: private signing key only in the trusted verifier process; matching public key only in the bridge/verification consumer. |
| AT-04 — Replay and idempotency | A challenge nonce is single-use. A valid first attestation must succeed; reuse of the same nonce must be rejected. SQLite nonce state must remain persistent for the running verifier deployment. |
| AT-05 — Payload quarantine and parser isolation | The exact target-host allowlist and browser request/redirect/subresource policy remain enforced. Application allowlisting is not a substitute for network-level egress/SSRF controls when using non-loopback targets. |
| AT-06 — Redaction and metadata leakage | Private keys, bearer tokens, nonce values, and sensitive target URL components must not be emitted to logs, browser code, or committed files. |
| AT-07 — Audit continuity and tamper detection | Durable nonce consumption and failure-safe diagnostics remain required for this service. The broader independent enterprise audit-checkpoint package is not a prerequisite for this personal-project run. |
| AT-08–AT-10 | Enterprise restore/replica, legal-hold propagation, and disposition-completeness packages are outside the current Reality Proof runtime slice. No PASS or operational coverage is claimed for them. |

The focused Reality Proof test suite is the current project-level regression gate. The previously reported **22 test files / 148 tests PASS** remains a dated automated-test result; it does not prove that the real verifier, bridge, target, signature, or replay path has run in the current environment.

## 4. Reality Proof execution boundary

The owner has requested real local verifier/bridge execution and signature/replay verification. The code provides separate Node services:

- Verifier: `npm run reality-proof:verifier`, default loopback listener `127.0.0.1:5174`.
- Council bridge: `npm run reality-proof:council-bridge`, default loopback listener `127.0.0.1:5175`.
- CLI signature smoke: `npm run reality-proof:verify`.
- Council bridge route: `POST /__mysticos/council/reality-proof-verification`, requiring the exact configured Origin and an empty JSON object.

The verifier requires `MYSTICOS_REALITY_TARGET_URL`, `MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS`, `MYSTICOS_REALITY_PRIVATE_KEY_PEM`, `MYSTICOS_REALITY_ACCESS_TOKEN`, and `MYSTICOS_REALITY_NONCE_DB_PATH`. The bridge additionally requires `MYSTICOS_REALITY_EXPECTED_FINGERPRINT`, `MYSTICOS_REALITY_PUBLIC_KEY_PEM`, and `MYSTICOS_REALITY_COUNCIL_BRIDGE_ALLOWED_ORIGINS`; it uses the same bearer token and defaults its verifier URL to `http://127.0.0.1:5174/__mysticos/reality-proof`.

These values are runtime inputs, not repository content. None is inferred or synthesized by this decision. The private key and bearer token must not be committed, pasted into issue/comment text, or placed in any `VITE_` variable. The expected fingerprint must come from a separately reviewed baseline; it must not be derived from the fresh artifact during the same verification request.

## 5. Current execution result and next evidence

At this documentation update, GitHub source and configuration can be inspected, but this session cannot read the owner's Windows process environment, local baseline files, or currently running services. No live verifier or bridge process has therefore been started here, and no real target capture, real signature acceptance, live nonce replay rejection, or Council bridge response is claimed.

The next technical evidence must be produced from the owner's controlled machine after supplying the runtime values locally:

1. Capture a loopback baseline candidate with `npm run reality-proof:capture-local-baseline`; inspect its JSON and paired PNG before treating it as a baseline.
2. Calculate its fingerprint with `npm run reality-proof:fingerprint-target -- <reviewed-baseline.json> [expected-target-url]`. Independently decide that the reviewed baseline is the one to pin.
3. Provision one matching key pair and a high-entropy token. Keep the private key in the verifier process; provide only the matching public key to the bridge/CLI.
4. Start verifier and bridge as separate processes using a persistent SQLite nonce path and exact target/origin allowlists.
5. Run `npm run reality-proof:verify`. Require `verified=true`, `integrityValid=true`, `proofValid=true`, `targetUrlValid=true`, equal actual/expected fingerprints, and reason `REALITY_PROOF_ATTESTATION_SIGNATURE_VALID`.
6. Exercise live replay: request one challenge, attest once successfully, then submit the identical nonce again and require HTTP **403**. The existing nonce-store tests additionally cover persistence across store instances and concurrent one-winner consumption.
7. POST an empty JSON object to the live Council bridge route with the configured exact Origin. Require HTTP **200** and the same verification flags/signature marker/fingerprint equality.

A failed or unavailable step remains failed/unverified; it must never be promoted to a successful Reality Proof assessment. Production readiness remains a separate technical question involving authenticated routing, TLS, network egress/SSRF controls, service identity, rate limiting, key/secret rotation, monitoring, and deployment-specific persistence/backup controls.

## 6. Change control

This record changes applicability/status only for G0-05, MysticOS governance D16, and the enterprise assurance-gate framing of AT-01–AT-10. It does not change Runtime Reality Proof cryptographic validation, target restrictions, nonce consumption, test coverage, XOSOMB local D16, or the status of any unlisted gate. Historical audit checkpoints remain intact and should be read as the state before this owner decision.
