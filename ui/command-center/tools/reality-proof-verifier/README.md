# Reality Proof verifier (Node)

This is a local/controlled-environment composition root for the challenge-based Reality Proof attestation service. It is not production-ready until the deployment security checklist below is satisfied.

## Required configuration

Set these variables in the verifier process environment; do not commit real values to the repository:

- `MYSTICOS_REALITY_TARGET_URL`: exact URL to capture.
- `MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS`: comma-separated exact hostnames approved by deployment policy. Hostnames are compared exactly; wildcards are not supported. An absent or empty runtime allowlist causes browser startup to fail closed. The same allowlist is applied to all Playwright HTTP(S) requests, including redirects and subresources; external CDNs must be explicitly approved. The configured target host is restricted to the exact target origin (scheme and port); other approved hosts must use their default port, and an HTTPS target cannot load HTTP subresources.
- `MYSTICOS_REALITY_PRIVATE_KEY_PEM`: PEM private key used only by this trusted Node process. Literal `\\n` sequences are converted to line breaks.
- `MYSTICOS_REALITY_ACCESS_TOKEN`: high-entropy bearer token with at least 32 characters.
- `MYSTICOS_REALITY_NONCE_DB_PATH`: persistent filesystem path for the SQLite challenge database.

Optional:

- `MYSTICOS_REALITY_VERIFIER_PORT`: defaults to `5174`.
- `MYSTICOS_REALITY_VERIFIER_HOST`: defaults to `127.0.0.1`. This server currently speaks plain HTTP and **rejects all non-loopback bind hosts**. For remote access, keep this service on loopback and place an authenticated TLS-terminating reverse proxy in front of it; do not expose the bare listener.
- `MYSTICOS_REALITY_VERIFIER_VERSION`: defaults to `mysticos-reality-verifier/1`.

Start with `npm run reality-proof:verifier`. Focused tests can be invoked with `npm run test:reality-proof`.

To exercise the verifier from a separate trusted Node shell, configure `MYSTICOS_REALITY_ACCESS_TOKEN`, `MYSTICOS_REALITY_PUBLIC_KEY_PEM`, `MYSTICOS_REALITY_TARGET_URL`, and the reviewed `MYSTICOS_REALITY_EXPECTED_FINGERPRINT`. Optionally set `MYSTICOS_REALITY_VERIFIER_URL`; it defaults to `http://127.0.0.1:5174/__mysticos/reality-proof`. With the verifier running, execute `npm run reality-proof:verify`. The CLI uses the bearer token only in the Node process and validates the challenge/attestation with the separately provisioned public key. Do not run this command in a browser bundle or expose the bearer token to client-side code.

`MYSTICOS_REALITY_EXPECTED_FINGERPRINT` must be a 64-character hexadecimal SHA-256 digest; malformed values fail closed. To calculate the stable target-baseline fingerprint, run `npm run reality-proof:fingerprint-target -- <reviewed-baseline.json> [expected-target-url]`. The tool rejects artifacts that fail the structural/proof/target gate and prints the value using normalization `MYSTICOS_REALITY_TARGET_FINGERPRINT_V1`. Review the baseline out-of-band before provisioning it; never derive the expected fingerprint from the fresh artifact during the same verification request.

## Endpoints

The handler exposes authenticated POST requests at:

- `/__mysticos/reality-proof/challenge`
- `/__mysticos/reality-proof/attest` with JSON body `{"nonce":"<challenge nonce>" }`

Both endpoints require `Authorization: Bearer <configured token>`. The challenge is consumed before capture, so callers must request a new challenge after any failed capture.

## Mandatory production blockers

- Browser request routing blocks hosts outside the exact allowlist, including redirect targets and subresources. This application-layer guard is not a replacement for network egress controls: DNS rebinding, allowed hostnames resolving to private/link-local addresses, and other network edge cases require deployment-level SSRF protection.
- Add rate limiting, TLS, service identity/authorization beyond a shared bearer token, secret rotation, key rotation, and operational monitoring.
- Ensure the SQLite file is persistent, access-controlled, backed up according to policy, and shared by every worker on the host. Multi-host deployments need a shared store with atomic nonce consumption.
- The LiveCouncilBicanhRealityProofVerificationProvider requires a challenge/attestation exchange plus a separately provisioned public key before fingerprint/lifecycle verification. It validates challenge target and expiry, then verifies the artifact digest, signature, nonce, target URL, timestamp, and freshness before any fingerprint result can be accepted. Missing exchange/key returns null, which leaves Council assessment fail-closed. The provider passes the `REALITY_PROOF_ATTESTATION_SIGNATURE_VALID` reason into the verification lifecycle, where it is persisted in both the durable result and history entry. Council assessment separately requires that marker before returning `OBSERVED`.
- Council Reality Proof target selection is server-side only. The browser bridge accepts an empty JSON object and invokes verification against `MYSTICOS_REALITY_TARGET_URL`; it rejects browser-supplied `resource` or target fields. Evidence resources (including evidence-file URLs) remain separate and are never forwarded as the Reality Proof target.
- The browser application bootstrap injects `HttpCouncilBicanhRealityProofVerificationProvider` when either (a) `import.meta.env.DEV` is true and `VITE_MYSTICOS_REALITY_PROOF_DEV_BRIDGE` is `"true"`, or (b) `import.meta.env.PROD` is true and `VITE_MYSTICOS_REALITY_PROOF_SERVER_BRIDGE` is `"true"`. Otherwise, it preserves the default `bootCommunication()` path. This is conditional client-side provider wiring only; it does not establish that the production verifier endpoint, authenticated TLS proxy, trusted configuration, approved target baseline, or deployment is present or operational. Never place the private signing key or verifier bearer token in browser code or the client bundle. Production activation requires a trusted authority boundary, independently approved target baseline, valid attestation verification, and completion of the deployment security checklist.
- Run focused tests, the full test suite, build, lint, formatting, and repository verification in the required Node/npm versions.

Never expose the private key or bearer token to browser code, logs, client bundles, or the repository. Verifier logs intentionally omit full target URLs and page console/error details because those values may contain secrets or user data. Do not treat a successful HTTP response as authority approval without independent consumer-side signature verification.
