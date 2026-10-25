# Reality Proof — Current Status Checkpoint

**Checkpoint date:** 2026-10-21
**Repository:** `T:\mysticos\ui\command-center`
**Branch:** `fix/council-reality-propagation-test`
**Last confirmed commit:** `90096231` — `fix: avoid duplicate reality screenshot readiness wait`

## Verified Git state

Latest reported status: no tracked changes and no staged changes; branch tracks `origin/fix/council-reality-propagation-test`.

Preserve these existing untracked items; do not stage them in this checkpoint commit:

- `../../.worktrees/`
- `eslint-errors-detail.json`
- `eslint-remaining.json`
- `eslint-report-20261019.json`
- `eslint-report-20261019-step2.json` through `eslint-report-20261019-step7.json`

The last confirmed commit was pushed successfully. Recheck Git before relying on this status.

## Readiness-wait fix and E2E evidence

Affected file: `src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts`.

The identified issue was duplicate render-readiness waiting between `BrowserRealityProofArtifactProducer.produce()` and `capture()`. The change skips the second wait when `capture()` has no `options.targetUrl`; if a target URL is supplied, navigation and readiness waiting still occur. `captureContent()` retains its readiness wait.

Reported E2E:

- Log: `reality-proof-positive-production-20261021-rerun.log`
- `VITEST_EXIT_CODE=0`
- 1 test passed; test duration approximately 25.724 seconds, suite approximately 32.06 seconds.
- Screenshot capture completed; reality node handler returned HTTP 200.
- Final diagnostic: `proofVerified=true`, `proofTargetUrlValid=true`, `proofIntegrityValid=true`, `proofValid=true`, `signatureMarkerPresent=true`, `fingerprintMatches=true`, `inspectionPassed=true`, `finalAssessment=OBSERVED`.
- Final authority snapshot: `authorityAuthoritative=true`, state `AUTHORITATIVE`, reason `BICANH_EVIDENCE_AUTHORITATIVE`.

**Limitation:** this E2E used a test verifier. It does not prove that the real external verifier cryptographically accepted a production-bound artifact.

## Relevant source findings

- `CouncilEvidenceAuthorityEvaluator.ts` rejects missing/invalid proof flags, missing signature-valid marker, missing or mismatched fingerprints. Rejection yields `INCOMPLETE`, `authoritative=false`, reason `BICANH_REALITY_PROOF_REJECTED`.
- `CouncilBicanhRealityAssessmentInvocation.ts` re-verifies supplied bundles when a provider is available and fails closed when verification is unavailable. Inspection requires `PASS`, non-empty observations, all observations visible/mounted/responsive, and no issues.
- `HttpCouncilBicanhRealityProofVerificationProvider.ts` validates the same-origin bridge response but does not cryptographically verify signatures itself.
- `vite.config.ts` enables the bridge only when `MYSTICOS_REALITY_PROOF_DEV_BRIDGE=true`. It requires target URL, approved expected fingerprint, public key and access token, then calls the live verification provider through `HttpRealityProofAttestationExchange`.
- `LiveCouncilBicanhRealityProofVerificationProvider.ts` fails closed when trusted inputs are missing and validates challenge/nonce, target, signature, artifact digest, freshness, fingerprint and lifecycle consistency.
- `tools/reality-proof-verifier/start.ts` starts the separate verifier with `RealityProofAttestationService` and `SqliteRealityProofNonceStore` for signed attestations and durable nonce consumption.

## Latest configuration check

All nine variables below were missing from the current PowerShell process:

- `MYSTICOS_REALITY_PROOF_DEV_BRIDGE`
- `MYSTICOS_REALITY_TARGET_URL`
- `MYSTICOS_REALITY_EXPECTED_FINGERPRINT`
- `MYSTICOS_REALITY_PUBLIC_KEY_PEM`
- `MYSTICOS_REALITY_ACCESS_TOKEN`
- `MYSTICOS_REALITY_VERIFIER_URL`
- `MYSTICOS_REALITY_PRIVATE_KEY_PEM`
- `MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS`
- `MYSTICOS_REALITY_NONCE_DB_PATH`

This does not establish the environment of already-running Vite or verifier processes. Never print or commit secret values.

## Remaining work

1. Recheck Git status; preserve unrelated untracked artifacts.
2. Confirm an independently reviewed approved baseline and expected fingerprint. Never derive the expected fingerprint from the fresh artifact being verified.
3. Provision a matching key pair: private key only in the trusted verifier; public key in the bridge.
4. Configure token, allowed target hosts, nonce database path and verifier URL in the appropriate process environments.
5. Start the separate verifier and Vite bridge in a controlled test environment.
6. Run `npm run reality-proof:verify`; record exit code and sanitized result.
7. Exercise the real bridge and Council assessment; verify signature, target/fingerprint matching, replay rejection and final authority state.
8. Record evidence and commit hashes. Do not claim production-boundary verification until these checks pass.

Useful scripts: `npm run reality-proof:verifier`, `npm run reality-proof:fingerprint-target`, `npm run reality-proof:verify`, `npm run test:reality-proof`.

## Resume instruction

Read this checkpoint and check `git status --short --branch`. Continue from the remaining work; do not repeat the completed readiness-wait investigation unless new evidence contradicts it. Preserve untracked files and never fabricate keys, approved fingerprints or successful verifier results.
