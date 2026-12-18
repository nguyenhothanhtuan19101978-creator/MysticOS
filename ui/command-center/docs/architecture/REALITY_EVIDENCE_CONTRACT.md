# Reality Evidence Contract

Status: Proposed implementation contract  
Scope: MysticOS Reality Proof production authority path  
Branch: `feat/reality-evidence-contract`

## 1. Purpose

A Council decision may treat browser reality as `OBSERVED` only when a trusted verifier has independently validated the evidence and its provenance. A producer-generated artifact, a screenshot, a self-reported Boolean, or a matching hash alone is not sufficient runtime attestation.

This document defines the trust boundary and records the implemented verifier primitives alongside integration work still outstanding. It does not assert that signed attestation is active in the live application or that production deployment is complete.

## 2. Current-state findings

The following findings were traced in the current repository source:

- `MysticOSApplicationBootstrap.ts` conditionally injects `HttpCouncilBicanhRealityProofVerificationProvider` when either the development bridge flag is enabled in a development build or the server bridge flag is enabled in a production build. Otherwise it calls `bootCommunication()` without a provider. This source-level wiring does not establish that a production verifier endpoint, proxy, trusted configuration, target baseline, or deployment is present or operational.
- `bootCommunication.ts` defaults `realityProofVerificationProvider` to `null` and passes an absent provider into evidence invocations as `undefined`.
- `LiveCouncilBicanhRealityProofVerificationProvider` returns `null` when `MYSTICOS_REALITY_EXPECTED_FINGERPRINT`, the trusted attestation exchange, or the separately provisioned public key is missing. With all inputs present, it validates a one-time target-bound challenge and verifies the signed full artifact digest, nonce, target, capture timestamp, and freshness before fingerprint/lifecycle evaluation.
- `DefaultBrowserRealityProofVerificationGate` checks artifact shape, a SHA-256 fingerprint, and exact target URL equality. Its `proofValid` check includes artifact-provided flags such as `screenshotPresent`, `browserRealityReachable`, and `evidenceAccepted`; those flags are not independent attestation by themselves.
- `Sha256BrowserRealityProofTargetFingerprint` uses a versioned canonical baseline (`MYSTICOS_REALITY_TARGET_FINGERPRINT_V1`) that excludes per-capture `proofId` and `capturedAt` while preserving content, viewport, URL, signals, and proof outcomes. The full signed artifact digest still binds every field for each individual capture. The expected baseline must be independently reviewed and provisioned.
- `HttpRealityProofAttestationExchange` is a Node/server-side client for the fixed challenge/attest routes; it rejects cleartext remote endpoints, redirects, unexpected response types/statuses, and oversized JSON. The `reality-proof:verify` CLI is an end-to-end verifier smoke-test, not a browser application integration.
- `LiveBrowserRealityProofArtifactProducer` captures screenshot, page content, and runtime data, but the public artifact builder does not preserve the raw screenshot or a verifiable browser-session attestation.
- `vite.config.ts` registers `/__mysticos/council/reality-inspection` inside Vite's `configureServer`. That is a development-server integration, not evidence of a deployed production verification service.
- The HTTP inspection provider has a synthetic fallback that emits `valid: true` and positive proof flags when `allowFallback` is enabled. That fallback must never be accepted as production authority.

These observations are source inspection, not runtime test results.

## 3. Trust boundaries

### 3.1 Evidence producer (untrusted input)

The producer may collect:

- browser URL, title, timestamp, viewport, and document/runtime snapshots;
- screenshot bytes and their MIME type;
- visible content and selected DOM observations;
- browser/session identifiers supplied by the trusted capture adapter.

The producer's `valid`, `confidence`, `realityState`, `evidenceAccepted`, and similar fields are claims. They must not be treated as authorization decisions.

### 3.2 Verification service (trusted decision point)

A Node-side verifier must:

1. validate the request schema, size limits, and allowed target URL;
2. establish the origin and freshness of the browser/session evidence using a trusted capture mechanism, not a client-supplied Boolean;
3. validate screenshot bytes and image dimensions from the bytes actually received;
4. bind the screenshot, DOM/runtime observations, target URL, capture time, and session identity into one immutable evidence record;
5. calculate artifact integrity over canonicalized evidence bytes;
6. separately produce a runtime-attestation result, with explicit reasons and verification timestamp;
7. reject missing configuration, malformed evidence, stale evidence, target mismatch, unknown session, failed capture, or verifier errors;
8. return a typed result that cannot be confused with the raw artifact.

If the service cannot establish trusted browser/session provenance, the result is rejected even if the artifact hash matches.

### 3.3 Council authority gate

Council receives a verification result only from the configured trusted provider. It must not promote a result based on:

- artifact `valid` or `verified` flags alone;
- an artifact-supplied fingerprint or expected fingerprint;
- a passing screenshot test fixture;
- a synthetic/offline fallback;
- artifact integrity without runtime attestation;
- runtime attestation without artifact integrity and target binding.

Absent provider, absent configuration, transport failure, or invalid result must remain fail-closed and must not become `OBSERVED`.

## 4. Separate verification dimensions

Use distinct fields and reason codes:

- **Artifact integrity** — the exact received artifact bytes match the digest recorded or authenticated by the trusted verifier. A digest detects changes; by itself it does not prove that the browser actually rendered the claimed page.
- **Runtime attestation** — the trusted Node capture adapter observed the configured browser/session and obtained the evidence during the claimed capture window.
- **Target binding** — the observed final URL matches the configured canonical target and allowed origin/path policy.
- **Freshness** — capture time and attestation age are within explicit configured limits.
- **Decision** — accepted only when every required dimension passes.

Do not use a static expected hash of a whole artifact containing volatile fields such as `proofId` and `capturedAt` as a proxy for runtime attestation. If a stable baseline fingerprint is needed, define the exact normalized fields it covers and version that normalization. Keep that baseline separate from the per-capture integrity digest.

## 5. Proposed typed contract

The final code contract should be equivalent to the following conceptual shape (names may be adapted to repository conventions):

```ts
type RealityEvidenceVerification = {
  kind: "REALITY_EVIDENCE_VERIFICATION";
  version: 1;
  accepted: boolean;
  artifactIntegrity: {
    valid: boolean;
    algorithm: "sha256";
    digest: string | null;
  };
  runtimeAttestation: {
    valid: boolean;
    captureId: string | null;
    sessionBound: boolean;
    capturedAt: string | null;
  };
  targetBinding: {
    valid: boolean;
    expectedUrl: string;
    observedUrl: string | null;
  };
  freshness: {
    valid: boolean;
    ageMs: number | null;
  };
  reasons: string[];
  verifiedAt: string;
};
```

This is a design sketch, not a committed TypeScript export. Do not accept a result serialized by the browser as trusted merely because it matches this shape; the result must originate from the trusted verifier boundary.

## 6. Configuration contract

Production configuration must be explicit and validated at startup:

- `MYSTICOS_REALITY_TARGET_URL`: required canonical target URL in production; no implicit localhost default in production.
- trusted capture/session binding: required production mechanism and configuration; do not infer it from the artifact.
- freshness threshold and maximum evidence size: explicit, validated limits with safe defaults documented in code.
- integrity digest policy: define whether the digest is generated and authenticated per capture or compared against a stable baseline. Never accept a digest supplied only by the producer as trusted expected state.

`MYSTICOS_REALITY_EXPECTED_FINGERPRINT` must not be populated with an invented value to make verification pass. Before retaining this variable, implementation must establish whether it represents a stable normalized baseline or should be replaced by per-capture integrity plus a separately authenticated baseline policy.

If any required production setting is absent or malformed, startup/verification must fail closed with a clear diagnostic. Development-only defaults and synthetic fixtures must be gated away from production builds.

## 7. Service boundary

The current Vite middleware may remain a development adapter, but production must use a separately registered Node-side service or an explicitly supported production server adapter. Both must implement the same typed verifier interface.

The browser-facing communication bootstrap must not instantiate Playwright or import Node-only modules. Inject a transport/provider from the appropriate composition root. The trusted Node service owns Playwright/browser capture, validation, and attestation.

Do not trust a browser client to submit an attestation result to itself. If the browser communicates with the Node service over HTTP, the Node service must perform or validate the trusted capture itself and return a server-generated verification result. The HTTP response should distinguish raw evidence from verified evidence.

## 8. Implementation sequence

1. **Contract and negative tests**
   - Add typed verification result and failure reason codes.
   - Test that producer flags cannot make an invalid or untrusted artifact pass.
   - Test missing target/configuration, URL mismatch, stale evidence, invalid screenshot bytes, and synthetic fallback rejection.
2. **Node verifier boundary**
   - Implement a Node-owned capture/verification service behind the existing provider interface.
   - Keep Vite middleware explicitly development-only; do not silently treat it as production.
3. **Production composition**
   - Add a Node composition root that constructs and injects the trusted provider.
   - Browser bootstrap remains browser-safe and does not create the verifier itself.
   - If no production Node composition root exists, add one only after identifying the actual deployment/start command and lifecycle.
4. **Authority integration**
   - Require the verified result for Council authority decisions.
   - Keep missing provider and exceptions fail-closed.
5. **Verification**
   - Run focused gate/provider/bootstrap tests, then scoped build/typecheck.
   - Run full verification and architecture scan before release because this changes a shared trust boundary.
   - Record exact commands, exit codes, and scope; do not claim runtime/production proof from unit tests alone.

## 9. Acceptance criteria

- No production authority path can accept a producer-supplied Boolean as runtime attestation.
- Artifact integrity and runtime attestation are independently represented and tested.
- Target URL is canonical, explicit in production, and checked against the final observed browser URL.
- No missing configuration silently falls back to localhost or synthetic positive evidence in production.
- No provider, capture failure, invalid evidence, stale evidence, or verifier exception can produce an accepted result.
- The trusted verifier is injected from a Node-side composition root, not the browser bootstrap.
- Tests prove rejection of forged artifacts, altered screenshot bytes, mismatched target URL, and synthetic fallback.
- Documentation and verification reports distinguish test-only evidence from actual production runtime evidence.

## 10. Non-goals and safety constraints

- Do not change Founder Decision Records or pending approval records.
- Do not change the authority gate to permissive mode to restore availability.
- Do not fabricate target URLs, baseline fingerprints, session identifiers, or successful runtime evidence.
- Do not claim production readiness until the deployment composition root and trusted browser/session mechanism are identified and exercised.

## 11. Implementation checkpoint — 2026-10-12

### Confirmed Git checkpoint

- Branch: `feat/reality-evidence-contract`
- Commit: `9b050fb4`
- Commit message: `feat: harden Reality Proof attestation and provider wiring`
- The implementation commit was pushed to `origin`.
- This checkpoint records the confirmed implementation work; it does not establish production readiness.

### Verification evidence

- The pre-commit verification hook completed successfully.
- `CouncilBicanhAutonomousEvidenceWorkLifecycle.test.ts`: 1 targeted test passed.
- `CouncilAutonomousEvidenceDecisionBridge.test.ts`: 2 targeted tests passed.
- These results are scoped test evidence only, not a full-system or production-runtime PASS.

### Remaining production verification

1. Trace the real production construction and injection of the Reality Proof verification provider, including the communication bootstrap.
2. Verify that runtime attestation depends on trustworthy browser/session evidence, not producer-supplied Boolean flags alone.
3. Verify that runtime attestation and artifact integrity remain separate checks.
4. Confirm the production target URL, expected fingerprint, and trusted session/capture binding from authoritative configuration. Never invent missing trusted values.
5. Confirm missing or invalid production configuration and provider/capture failures fail closed, with no silent positive fallback.
6. Run the appropriate T2/T3 verification before declaring release or production readiness.

### Local diagnostic artifacts

- `reality-proof-search.txt`
- `reality-provider-wiring.txt`

These are local, untracked diagnostic artifacts. Preserve them and do not stage them unless explicitly reviewed and intentionally selected.
