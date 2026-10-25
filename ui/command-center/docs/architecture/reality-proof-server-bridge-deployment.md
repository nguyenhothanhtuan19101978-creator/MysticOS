# Reality Proof Council Server Bridge

Status: implemented in code; deployment and production approval remain unverified.

## Purpose

The browser provider calls the same-origin path
/__mysticos/council/reality-proof-verification. Vite only serves its existing
bridge through configureServer, so it is not a deployed production endpoint.
The Node service in tools/reality-proof-council-bridge/start.ts provides that
endpoint as a separately started process. The service keeps the verifier token
and pinned public key on the server.

## Required server environment

- MYSTICOS_REALITY_TARGET_URL: exact target URL that Council is allowed to verify.
- MYSTICOS_REALITY_EXPECTED_FINGERPRINT: 64-character baseline fingerprint independently calculated from a reviewed baseline.
- MYSTICOS_REALITY_PUBLIC_KEY_PEM: public key corresponding to the attestation signer.
- MYSTICOS_REALITY_ACCESS_TOKEN: server-only token shared with the attestation verifier; minimum 32 characters.
- MYSTICOS_REALITY_COUNCIL_BRIDGE_ALLOWED_ORIGINS: comma-separated exact origins, without a path or trailing slash, for example https://app.example.org.
- MYSTICOS_REALITY_VERIFIER_URL: optional verifier endpoint; defaults to http://127.0.0.1:5174/__mysticos/reality-proof.
- MYSTICOS_REALITY_COUNCIL_BRIDGE_HOST: bind host; defaults to 127.0.0.1.
- MYSTICOS_REALITY_COUNCIL_BRIDGE_PORT: bind port; defaults to 5175.

Remote target and browser origins must use HTTPS. HTTP is accepted only for loopback development targets. The attestation verifier itself must also be started separately with its required private key, allowed target host list, token, and durable nonce database configuration.

## Start and route

Run the attestation verifier and the Council bridge as separate Node processes from ui/command-center:

- npm run reality-proof:verifier
- npm run reality-proof:council-bridge

The application host must reverse-proxy the exact path
/__mysticos/council/reality-proof-verification to the bridge listener. The
reverse proxy must also enforce the application's existing authenticated
session/founder authorization and rate limits. Origin allowlisting is browser
request validation, not authentication: non-browser clients can forge Origin
headers, so this standalone endpoint must not be exposed as an unauthenticated
public service.

Set VITE_MYSTICOS_REALITY_PROOF_SERVER_BRIDGE=true in the frontend build
environment only after the endpoint and proxy are deployed. This VITE_ variable
is a public feature flag, not a secret. Do not put the access token, private key,
or other server-only credentials in any VITE_ variable.

## Fail-closed behavior and rollout

The server process refuses to start with missing or malformed target, baseline,
public key, token, or allowed-origin configuration. Invalid resource URLs,
rejected origins, malformed bodies, concurrency saturation, verifier failures,
and missing verification results do not produce a successful verification
response.

This code does not prove that a real production target, independently reviewed
baseline, reverse-proxy authentication, TLS, network boundary, key rotation,
monitoring, or deployment configuration has been provisioned. Keep the PR in
Draft and do not claim production readiness until those properties are verified
in the actual deployment environment.
