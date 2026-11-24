# Windows Operations Manager — Service Health Contract

**Status:** health integration is implemented for Council Bridge, Reality Proof Verifier, Excel Encryption, Excel CSDL, Founder Auth and Zalo Auth; Caddy remains unsupported. Machine 2 evidence is recorded in the adapter audit. A versioned staging manifest and read-only validator are committed. The initial structural validator passed on Machine 2 (4/4 tests, seven services). The source-aware extension verifies audited source-file paths, exact environment-variable-name parity, entry points, loopback bind hosts and source default ports; its expanded Machine 2 verification passed (9/9 tests). The 22 unresolved policy warnings remain intentional; the manifest is not installable. Focused child-process HTTP tests for Reality Proof Verifier and Council Bridge use synthetic-only configuration and are included in `npm run test:reality-proof`; Machine 2 reported 22/22 test files and 145/145 tests passing, including both HTTP integration tests.
**Scope:** local Windows service supervision for MysticOS. This document does not authorize production activation, network exposure, credential provisioning, or Windows SCM changes.

## 1. Goals and non-goals

The contract lets a local supervisor distinguish process liveness from application readiness. It must not expose operational details or become an alternate authority/approval channel.

It does not:
- prove that Founder identity, recovery authority, or any privileged session exists;
- approve a Reality Proof signing key, trust anchor, target fingerprint, or baseline;
- enable Zalo OAuth or assert that the provider is reachable;
- expose application, database, proxy, or secret-bearing endpoints to LAN/Internet;
- replace service-specific integration tests or end-to-end evidence.

## 2. HTTP contract

Each implemented service may expose the following local-only paths on its existing loopback listener. No new listener or port is created for health checks.

| Method | Path | Meaning | Success | Not ready |
|---|---|---|---|---|
| GET | `/_ops/live` | Event loop and HTTP process are responsive | `200` | Not applicable; process-level failure is represented by no response/connection failure |
| GET | `/_ops/ready` | Required startup configuration and local resources are initialized | `200` | `503` |

The endpoint is not a general diagnostics API. Unknown methods/paths return the service's ordinary not-found response.

### Fixed response schema

Liveness success:

```json
{"status":"live"}
```

Readiness success:

```json
{"status":"ready"}
```

Readiness failure:

```json
{"status":"not_ready"}
```

Responses use `Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`, and a small fixed content length. No exception text, environment-variable values, file paths, hostnames, fingerprints, credential state, database names, or dependency details are returned.

## 3. Access control and listener safety

1. Health routes are handled only on the service's existing listener; no separate health port is opened.
2. Before returning a health response, inspect the actual socket peer address. Accept IPv4 loopback (127/8) and IPv6 loopback (::1), including the runtime's normalized IPv4-mapped representation only when it unambiguously represents loopback.
3. Do not trust `Host`, `Forwarded`, `X-Forwarded-For`, or other client-supplied headers to establish locality.
4. Non-loopback peers receive the ordinary not-found response or connection rejection; do not reveal that a health route exists.
5. Keep health routes outside user-facing proxy route allowlists. The local supervisor should connect directly to the loopback listener.
6. Apply a short request deadline and bounded response. Health handlers must not perform unbounded I/O.

The current application listeners are intended to bind loopback. The peer-address check remains mandatory defense in depth and prevents a future proxy/configuration mistake from turning the endpoint into a remote information channel.

## 4. Readiness semantics by service

Readiness is a narrow statement that the service completed its own local initialization. It is not a promise that every remote provider or business operation will succeed.

| Service | Ready only after | Must not claim |
|---|---|---|
| Founder Auth | Required config validation succeeded; identity registry, session store and HTTP handler initialized; optional step-up components are either completely configured and initialized or entirely absent; credential file metadata confirms a regular bounded file without reading or parsing credential bytes | That a Founder is provisioned, authenticated, authorized, or able to exercise recovery/step-up authority |
| Zalo Auth | Required provider configuration passed local format validation; persistent auth store/schema and OAuth handler initialized; optional Founder step-up integration is either fully initialized or absent | That Zalo is enabled by governance, provider network is reachable, a user is authenticated, or Founder authority is granted |
| Reality Proof Verifier | Target policy and cryptographic config passed validation; nonce store, attestation service, handler and listener initialized | That target is reachable, a trust anchor/baseline is approved, or any evidence is valid |
| Council Bridge | Bind policy passed; target/fingerprint/public-key/origin config passed validation; bridge handler and any configured verifier exchange initialized | That the expected fingerprint is approved, remote verifier is reachable now, or Council has accepted evidence |
| Excel Encryption | Required service token and proxy policy passed validation; crypto provider and HTTP handler initialized | That a workbook is valid, encrypted, or decryptable |
| Excel CSDL | Workbook path and sheet configuration passed validation; reader and HTTP handler initialized; any required workbook-open validation completed without exposing workbook content | That workbook data is current, authoritative, or operationally approved |
| Caddy | A separately pinned production artifact and validated production config are loaded; required local upstream route configuration is syntactically valid | That any upstream application is ready; upstream readiness is monitored independently |

If a service cannot safely establish a meaningful readiness predicate without adding a new privileged or destructive operation, leave its readiness probe unimplemented and report it as unsupported/blocked in Operations Manager. Do not invent a weak success condition.

## 5. Probe behavior and supervisor interpretation

- Probe interval, timeout, startup grace period, and failure threshold are supervisor policy and must be explicit in the future manifest; they are not chosen by this contract.
- A probe timeout, connection refusal, invalid status code, malformed body, unexpected content type, or schema mismatch is a failed probe.
- `live` failure means the process is unavailable or unresponsive.
- `live` success plus `ready` failure means the process exists but must not receive application traffic.
- Repeated readiness failure may mark the service degraded/blocked. Automatic restart policy is a separate, reviewed SCM decision.
- Do not automatically restart a service merely because a remote third-party provider is unavailable.
- The supervisor must display unknown/unsupported distinctly from ready and not-ready. Missing probes must never default to healthy.

## 6. Implementation requirements

Each service adapter must:
1. register health handling without weakening existing authentication, origin, trusted-proxy, request-size, or route policies;
2. validate the socket peer address using a shared, unit-tested loopback helper;
3. use only already-initialized local state for readiness; no credential reads for display, secret comparisons in responses, network dependency checks, database writes, or authority-changing calls;
4. return only the fixed schema above;
5. close cleanly under existing SIGINT/SIGTERM shutdown behavior;
6. include tests for loopback acceptance, remote-peer rejection, exact response body/status/headers, readiness transition, malformed requests, and absence of sensitive data.

Tests must use temporary test resources and synthetic credentials only. Never read production Founder credential/identity files or request real secrets to run tests.

## 7. Rollout sequence

1. Implement and test a shared health response/peer-policy helper.
2. Add health handlers one service at a time, beginning with a service whose readiness predicate is fully observable from already-initialized local state.
3. Add focused tests and run the relevant test suite on Machine 2.
4. [COMMITTED] Add a versioned declarative staging manifest containing probe paths, source-backed defaults, dependencies, required/optional classification, executable identity, data-root references and environment-variable names only.
5. [COMMITTED — initial Machine 2 baseline passed; source-aware extension pending] Validate manifest structure and source consistency without starting or contacting services.
6. Only after explicit separate approval, design an elevated SCM installer with dry-run output, service identity/ACL plan, rollback, and no secret values in command lines or logs.

## 8. Current implementation status

- Council Bridge loopback bind validation is implemented and Machine 2 reported 19/19 test files and 124/124 tests passing in `npm run test:reality-proof`.
- Shared `tools/service-health/LocalServiceHealth.ts` implements fixed loopback-only responses and has focused unit tests.
- Council Bridge health routes are integrated; Machine 2 reported 20/20 test files and 143/143 tests passing in `npm run test:reality-proof` after that increment. A child-process HTTP integration test starts the actual entry point with a synthetic Ed25519 public key, synthetic token and loopback-only target/origin configuration, then checks live/ready, response redaction, protected-route origin enforcement and exact route handling. It passed on Machine 2 as part of the 22-file/145-test Reality Proof suite.
- Reality Proof Verifier uses the shared health helper on its existing loopback listener; Machine 2 reported 20/20 test files and 143/143 tests passing after this integration. A child-process HTTP integration test starts the real entry point with a synthetic Ed25519 key, synthetic bearer token and temporary SQLite nonce store, then checks live/ready, response redaction, exact route handling and protected-route authentication. It passed on Machine 2 as part of the 22-file/145-test Reality Proof suite.
- Excel Encryption invokes the shared helper before trusted-proxy and bearer-token checks on its existing loopback listener. Its readiness predicate reflects successful startup configuration validation and crypto-provider module loading. Machine 2 reported the focused synthetic-credential HTTP integration test passing (1/1), including live/ready response checks and protected-route authentication.
- Excel CSDL awaits successful workbook and worksheet initialization before creating its listener; health routes use the shared helper before trusted-proxy and bearer-token checks. Machine 2 reported the focused synthetic-workbook child-process HTTP integration test passing (1/1), verifying that readiness is reported only after the temporary workbook and `CSDL` worksheet open successfully.
- Founder Auth health routes use the shared loopback helper before trusted-proxy checks. Readiness is gated by initialized SQLite stores/handler and a metadata-only regular-file/size check of the configured credential file; the credential contents are never read or parsed for health. A synthetic-resource child-process HTTP integration test passed on Machine 2 (1/1 file, 2/2 tests), covering both provisioned-metadata and missing-credential readiness states. Zalo Auth health routes use the shared loopback helper before trusted-proxy checks. Readiness follows local provider-config format validation, persistent SQLite schema initialization, OAuth client construction and any all-or-nothing optional step-up initialization; it does not contact Zalo or prove credentials are genuine. A child-process HTTP integration test using synthetic-only config and a temporary database passed on Machine 2 (1/1 file, 1/1 test). The optional service remains unactivated. Caddy health endpoints remain unimplemented.
- `npm run test:reality-proof-health` runs the two entry-point HTTP integration tests directly; both are also included in `npm run test:reality-proof`. Machine 2's 22/22-file, 145/145-test run passed. The tests use only synthetic credentials/keys, temporary resources and dynamically reserved loopback ports. They do not call the target URL or enable production authority.
- No Windows services have been installed or started by Operations Manager.
- No GitHub Actions workflow is to be run.
- No DNS, router, firewall, port-forwarding, public ingress, Founder authority, Reality Proof trust, or Zalo provider activation is authorized by this document.
