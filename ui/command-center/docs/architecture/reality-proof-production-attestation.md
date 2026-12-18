# Reality Proof Production Attestation Contract

Status: Proposed; not production-ready  
Scope: MysticOS Command Center Reality Proof evidence path  
Authority rule: missing, stale, malformed, unsigned, or unverifiable evidence MUST NOT be promoted to `OBSERVED`.

## 1. Current implementation facts

- `vite.config.ts` registers `/__mysticos/council/reality-inspection` using Vite's `configureServer` hook. That is a development-server integration, not proof of a deployed production service.
- `CouncilRealityInspectionNodeHandler` calls an artifact producer and serializes its artifact. It does not independently attest the artifact's origin.
- `LiveBrowserRealityProofArtifactProducer` uses Playwright to capture screenshot, content, and runtime data. Its artifact-only `produce()` contract remains metadata-focused; the attestation path uses the request-scoped `produceCapture()` result to transport the exact PNG separately without adding image bytes to the stable artifact or target fingerprint.
- `CouncilRealityInspectionHttpProvider` can validate payload shape and reject known synthetic markers. These checks are useful input validation, but a remote server can forge ordinary-looking JSON and set every Boolean to true.
- `Sha256BrowserRealityProofFingerprint` hashes serialized artifact JSON, including per-capture values such as `proofId` and `capturedAt`. It is an artifact digest, not a stable deployment identity or a trust anchor.
- `Sha256BrowserRealityProofTargetFingerprint` now defines `MYSTICOS_REALITY_TARGET_FINGERPRINT_V1`: canonicalizes the approved target snapshot and omits only the volatile `proofId` and `capturedAt` fields. The signed canonical artifact digest remains per-capture and covers those fields. The expected baseline must still be provisioned from an independently reviewed artifact.
- `MYSTICOS_REALITY_EXPECTED_FINGERPRINT` is currently resolved from environment configuration. A missing value must remain a fail-closed condition.

## 2. Trust boundaries

The implementation MUST keep these claims separate:

1. **Capture** — Playwright actually navigated to the configured target and obtained a screenshot and browser-side observations.
2. **Artifact integrity** — the received bytes/payload have not changed since the trusted signer produced them.
3. **Target binding** — the capture is bound to the exact configured target URL and a request-specific nonce.
4. **Freshness** — the attestation timestamp is within a configured short maximum age and the nonce has not been reused.
5. **Authority decision** — only after all required checks pass may the caller consider the result eligible for Council assessment. The HTTP response itself is never authority.

A hash calculated by the consumer from untrusted JSON proves only what bytes were received; it does not prove who produced them. Boolean flags and a claimed `source: REAL_BROWSER_SCREENSHOT` are assertions, not provenance.

## 3. Required production protocol

A production verifier service must be a separately started Node process or an explicitly documented server composition root, not an implicit Vite middleware dependency.

For each request:

1. The caller sends a cryptographically random, single-use nonce and the expected target identity. It does not choose an arbitrary URL.
2. The verifier resolves the target from trusted server configuration, validates HTTP(S), rejects credentials in URLs, and applies an explicit host/port allowlist to prevent SSRF.
3. The verifier performs the Playwright capture itself and verifies that the final page URL remains within the configured target policy after redirects.
4. The verifier constructs a versioned attestation envelope containing the nonce, canonical target URL, capture timestamp, artifact digest, screenshot digest, runtime-observation digest, verifier version, and explicit verification outcomes.
5. The service signs the canonical envelope with a server-held asymmetric private key. The private key must never be included in browser bundles, source control, artifacts, or logs.
6. The consumer verifies the signature using a pinned/configured public key, checks nonce equality and single-use state, validates target binding, enforces freshness, recomputes available digests, and rejects unsupported envelope versions.
7. Any missing configuration, signature failure, nonce replay, URL mismatch, stale timestamp, failed proof, service error, or parsing error is a hard rejection. No fallback may manufacture an `OBSERVED` result.

The signing key and public-key rotation policy must be documented before production activation. A shared HMAC secret embedded in client-side code is not an acceptable substitute.

## 4. Fingerprint semantics

Do not compare a full per-capture artifact hash to a fixed expected fingerprint: dynamic fields make that comparison unsuitable for fresh captures. The implemented versioned target-baseline normalization is `MYSTICOS_REALITY_TARGET_FINGERPRINT_V1`; it includes target URL, title, content, viewport, state, confidence, signals, and proof outcomes while excluding only `proofId` and `capturedAt`.

Use distinct names and contracts for:

- `artifactDigest`: recomputed digest of the exact captured artifact payload;
- `screenshotDigest`: digest of the captured PNG bytes;
- `runtimeObservationDigest`: digest of the captured runtime observation;
- `targetIdentity`: a trusted configuration identity for the target, not a digest invented from the current capture;
- `attestationSignature`: signature over the canonical, versioned envelope.

No baseline value may be invented to make verification pass. Use `npm run reality-proof:fingerprint-target -- <reviewed-baseline.json> [expected-target-url]` only against an independently reviewed, approved baseline artifact to calculate `MYSTICOS_REALITY_EXPECTED_FINGERPRINT`. Never calculate it from the fresh artifact during the same verification request. Production configuration is incomplete until this baseline and the public signing key are provisioned through a trusted deployment channel.

## 5. Acceptance tests required before enabling production authority

- Reject a missing verifier URL, target policy, pinned public key, or verifier configuration.
- Reject malformed envelopes, unsupported versions, invalid signatures, changed payload bytes, and changed screenshot bytes.
- Reject a nonce mismatch, nonce replay, stale/future timestamp, redirect outside the target policy, and target mismatch.
- Reject a server that returns HTTP 200 with false proof outcomes or synthetic fallback markers.
- Reject an unreachable verifier and all verification exceptions; never downgrade to fallback.
- Demonstrate a successful capture against an explicitly provisioned test target using the real Playwright path.
- Run unit tests, integration tests, TypeScript build, lint, and the repository's required verification scripts in the intended Node version; record exact commands and results.
- Verify the production service is started independently of Vite and that its private signing key is not shipped to the frontend.

## 6. Rollout rule

This contract is an authority gate, not a claim that the production verifier is ready. Keep Reality Proof fail-closed and do not promote production evidence to `OBSERVED` until the required protocol, server composition root, signature verification, acceptance tests, and deployment configuration are implemented and independently verified. Do not modify Founder Decision Records or relax the authority gate as part of this work.

## 7. Operational checkpoint — 2026-12-18

### Reviewed local baseline candidate

The operator reviewed the 2026-12-18 11:39 capture and confirmed that the PNG displayed the complete Reality surface. The paired candidate artifacts were:

- JSON: `baseline-candidate-20261218-113907-084.json`
- PNG: `baseline-candidate-20261218-113907-084.png`
- Capture target: `http://127.0.0.1:5174/`
- Reported viewport: `1280x720`
- Reported state: `OBSERVED`, confidence `HIGH`
- Reported proof flags: screenshot present, PNG signature valid, viewport valid, browser Reality reachable, evidence accepted.
- Operator-reported SHA-256 of JSON: `489E3AD9F28A73095CDEA831B86B0EA885DD451985F9A6E0D2D60358AE92A77C`
- Operator-reported SHA-256 of PNG: `7C7082139433CEB9C6E67FA8D320C098EF96AA786C37491554DF8DC75C18CA23`
- Independently reviewed candidate target fingerprint: `3848ab59dc8230b51e75fb3022bdbfb5104246ac3a66c1f9e50a2365d4c37144`

These values record the operator-reviewed candidate and its reported hashes; they are not proof that the production verifier has been provisioned or activated. The artifact metadata's Boolean proof fields remain claims. The current attestation signs the canonical full artifact digest, but the artifact contract does not include the raw PNG bytes; therefore the signature does not cryptographically bind or prove the screenshot pixels. The visual confirmation is an operator review, not a cryptographic screenshot attestation.

### Bootstrap and environment state

Source inspection of `tools/environment-bootstrap/bootstrap.mjs` confirms that Reality Proof configuration is all-or-nothing across these eight variables:

- `MYSTICOS_REALITY_TARGET_URL`
- `MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS`
- `MYSTICOS_REALITY_PRIVATE_KEY_PEM`
- `MYSTICOS_REALITY_ACCESS_TOKEN`
- `MYSTICOS_REALITY_NONCE_DB_PATH`
- `MYSTICOS_REALITY_EXPECTED_FINGERPRINT`
- `MYSTICOS_REALITY_PUBLIC_KEY_PEM`
- `MYSTICOS_REALITY_COUNCIL_BRIDGE_ALLOWED_ORIGINS`

When none is present, bootstrap explicitly continues in fail-closed development mode and logs that Council evidence is not authoritative. When any are present, all eight are required; the bootstrap validates target/host binding, fingerprint format, token length, RSA public/private key pairing, exact allowed origins, and distinct verifier/bridge ports. Its `check` mode is documented in code as a read-only preflight: it starts no services and changes no files.

The operator's environment inspection reported all eight variables absent from PROCESS, USER, and MACHINE scopes. The subsequent PowerShell session was exited; process-scoped values from that session must not be treated as persistent configuration. No claim is made here that signing keys, token, or a persistent nonce database have been provisioned.

### Persistent nonce storage

`SqliteRealityProofNonceStore` rejects an empty path and `:memory:`, enables WAL and a busy timeout, creates the challenge table/index, and consumes a challenge using a conditional atomic update. Production still requires a persistent access-controlled database path and operational backup/worker-sharing policy. This implementation detail does not establish that a database file exists in the current environment.

### Current disposition and remaining blockers

- Baseline visual review: operator-confirmed for the 11:39 PNG.
- Candidate fingerprint: calculated from that reviewed baseline; not provisioned as a production trust anchor.
- Runtime signing material and bearer token: not provisioned.
- Persistent SQLite nonce database: existence and operational readiness unverified.
- Target, hostname allowlist, and Council bridge origins: not provisioned persistently.
- Verifier and Council bridge deployment, authenticated TLS reverse proxy, network egress/SSRF controls, rate limiting, rotation, monitoring, and production runtime exercise: not verified.
- Production Reality Proof authority: **NOT READY; fail-closed behavior must remain in force**.

Do not generate replacement credentials merely to make bootstrap pass. Resume only after the deployment owner provisions the complete trust configuration through an approved secret-management channel, then perform the read-only bootstrap preflight and controlled service verification. No Founder Decision Records, approval records, or authority gates are changed by this checkpoint.

## 8. Implementation checkpoint — 2026-12-19

The follow-on protocol revision is V3: the request-scoped `EvidenceRuntimeSnapshot` travels with the artifact and screenshot, is bound to the artifact target URL/title, and is covered by `runtimeObservationDigest`. The verifier and consumer reject malformed snapshots, mismatched target metadata, and digest mismatches. V2 envelopes are no longer accepted by this verifier. The V1 target fingerprint and artifact contract are unchanged.


The source implementation now carries a request-scoped screenshot alongside its artifact through the signed attestation path:

- `produceCapture()` returns the artifact and the exact `RealBrowserScreenshot` from one Playwright capture. The producer serializes its shared runtime/page capture lifecycle; the existing `produce()` method remains available for artifact-only consumers such as the Vite Reality Inspection handler.
- Attestation payload version 3 signs the canonical artifact digest, the SHA-256 digest of the decoded PNG bytes, and the canonical runtime-observation digest. The consumer independently validates and hashes the received runtime snapshot and PNG before issuing the runtime verification capability.
- PNG validation checks the Base64 data URL, byte limit, PNG signature, chunk framing, CRCs, IHDR format/dimensions, IDAT presence, and terminal IEND marker. The configured PNG byte ceiling is 8 MiB.
- The verifier HTTP handler bounds the serialized response to the Base64 image budget plus a fixed 1 MiB envelope allowance. The HTTP exchange enforces a 12 MiB response ceiling and rejects invalid envelope versions/shapes.
- `BrowserRealityProofArtifactContract`, `Sha256BrowserRealityProofTargetFingerprint`, and the approved V1 target-baseline normalization remain unchanged.

The corresponding unit and integration test sources cover altered screenshot bytes, malformed PNGs, dimension mismatch, oversized responses, real Playwright capture, and concurrent requests through the shared producer.

This checkpoint records source changes only. Prettier, ESLint, TypeScript, Vitest, and local end-to-end verification have not been run from the repository working tree in this session. The implementation must not be treated as gate-verified or production-ready until those checks pass. The deployment configuration and operational blockers recorded above remain in force; Reality Proof authority stays **NOT READY** and fail-closed.
