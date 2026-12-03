# XOSOMB End-to-End Transport Integration Test Plan

Status: **IMPLEMENTED ON MAIN; MACHINE 1 TARGETED VERIFICATION PASSED; OFFLINE TEST ONLY**
Milestone: P5.DO.3c.15 / 14c.2
Date: 2026-12-03

## Goal

Add one deterministic integration test that wires the existing XOSOMB authorization gate, XOSOMB HTTPS transport, shared pinned HTTPS socket helper, XOSOMB capture execution adapter, and a test immutable store into one offline flow.

The test must exercise a real local TLS socket and observe the actual socket peer. It must not contact `xosomb.com.vn`, any public network endpoint, or any production source.

## Existing components to reuse

- `XosombCaptureExecutionAdapter` for authorization/request validation, transport invocation, exact-byte hashing, manifest construction and immutable-store handoff.
- `XosombLotteryEvidenceCaptureHttpsTransport` for per-hop authorization, redirect handling, deadline and transport receipts.
- `resolveLotteryEvidenceCaptureDestination` and `requestLotteryEvidenceCapturePinnedHttpsHop` through the transport's normal production defaults.
- `LotteryEvidenceCaptureTestTlsFixtures.ts` for the static test-only certificate and private key. The certificate SAN must match the synthetic request hostname; the fixture key must never be used outside tests.
- The existing synthetic authorization, registry and permission-evidence fixture shape from `XosombCaptureExecutionAdapter.test.ts`.
- A small in-memory test store that implements `putIfAbsent` and records the exact bytes/key/manifest.

Do not duplicate production DNS/IP classification, TLS verification, socket pinning, authorization validation, or hashing logic in the test.

## Localhost constraint and narrowly scoped test seam

The shared DNS resolver intentionally rejects loopback and all non-public addresses. Therefore, a real local TLS server cannot be reached through the production DNS resolver without weakening the production network policy.

Implemented as an optional, constructor-injected destination-resolver seam on `XosombLotteryEvidenceCaptureHttpsTransport`:

- Production default remains `resolveLotteryEvidenceCaptureDestination` unchanged.
- Test override returns a frozen, deterministic destination for the synthetic hostname, pinned to `127.0.0.1`, with the expected family and TLS server name.
- The test policy's `validateResolvedAddresses` accepts exactly `["127.0.0.1"]`; it must reject any other address.
- The real `requestLotteryEvidenceCapturePinnedHttpsHop` remains in use. Only its test request function redirects the TCP port to the ephemeral loopback listener and trusts the static test CA. It must not disable `rejectUnauthorized`, alter the HTTP Host header, or change TLS SNI/certificate hostname verification.
- The test asserts the observed socket peer is `127.0.0.1` and that it equals the pinned address recorded in the transport trace.

This seam is dependency injection for deterministic tests, not a production bypass. No environment variable, runtime flag, or user-configurable option may activate it in production composition.

The test explicitly does **not** claim to test the production system DNS resolver's public-address screening. That behavior remains covered by the existing DNS resolver/network-policy tests and must remain unchanged.

## End-to-end test flow

1. Build a synthetic approved authorization fixture bound to synthetic permission evidence, source registry entry, exact origin/path, GET and `text/html`. Label all fixture records synthetic/test-only; approval values exist only to exercise validation.
2. Create a request using `createXosombAuthorizedCaptureRequest` and a fixed test clock/date.
3. Start an HTTPS server bound only to `127.0.0.1` on an ephemeral port. Use the static test certificate whose SAN matches the synthetic hostname.
4. Serve deterministic HTML bytes, with `Content-Type: text/html`, exact `Content-Length`, no content encoding and a successful status.
5. Instantiate the XOSOMB transport with the test-only destination resolver seam and the real shared pinned HTTPS hop, wrapped only to inject the ephemeral listener port and test CA.
6. Instantiate the real `XosombCaptureExecutionAdapter` with that transport and the in-memory immutable store.
7. Execute the synthetic request. Verify the full request path reaches the real local TLS server and the response is passed unchanged to the adapter/store.
8. Verify the returned manifest is `pending_review`, contains the exact byte length and SHA-256, and the storage key is content-addressed. Verify the store received byte-for-byte identical response bytes.
9. Verify the transport trace contains the exact requested URL, deterministic resolver answer and observed socket peer; verify Host/SNI hostname behavior remains correct.
10. Close the HTTPS server in `finally`, including on assertion failure.

## Required assertions

- Authorization is evaluated for the initial URL before destination resolution/socket activity.
- The HTTPS request uses the pinned destination; observed `socket.remoteAddress` equals the pin.
- TLS certificate hostname verification remains enabled and succeeds only for the matching SAN.
- Exact response bytes survive transport, adapter hashing and immutable-store handoff without decode/re-encode.
- SHA-256, content length, content-addressed key and manifest fields agree with those exact bytes.
- Manifest status remains `pending_review`; this test does not validate a draw result or authenticate the publisher.
- No production host, public DNS resolver, live XOSOMB URL, scheduler, worker or external persistence is used.

## Negative conformance cases

Keep the first integration test focused on the successful complete composition. Add separate focused integration cases only if they can reuse the same local fixture safely:

- mismatched TLS SAN is rejected and store is not called;
- unauthorized initial URL is rejected before destination resolution and socket activity;
- oversized streamed body is aborted and store is not called.

Redirect authorization-before-DNS, mixed DNS answer rejection, resolver cancellation, redirect limit, and malformed receipt cases already have deterministic transport-level coverage. Do not duplicate the entire existing unit matrix in this integration test.

## Explicit boundaries

This test proves a local deterministic composition path through the real Node TLS socket helper. It does not prove:

- production DNS resolver, public DNS answers, egress firewall, or certificate-store configuration;
- permission from the real publisher or approval of the candidate source;
- Windows NTFS directory-entry or host/power-loss durability;
- process-crash durability (covered separately by the XOSOMB worker tests);
- production service composition, scheduling, live capture, source activation, parser promotion, draw validation, dataset publication or research activation.

Keep AZ24 contracts, validators, parser, worker allowlist and runtime behavior unchanged.

## Implementation status (2026-12-03)

- Added the optional `resolveDestination` constructor seam. If omitted, the transport still calls `resolveLotteryEvidenceCaptureDestination` with its existing DNS lookup and abort signal.
- Added `XosombCaptureEndToEnd.integration.test.ts`, which runs the real shared pinned HTTPS hop against a loopback TLS server using the static test certificate and private key.
- The test-only request wrapper changes only the TCP port to the ephemeral local listener and supplies the test CA; it preserves the URL hostname, Host header, SNI and default TLS hostname verification.
- The injected resolver pins `127.0.0.1`; the test-specific address validator accepts exactly that single address. The shared production public-IP policy is not changed.
- The shared HTTPS helper reads the actual socket peer and rejects it unless it equals the pin; the test asserts the peer, Host header, SNI, exact bytes, SHA-256, content-addressed key and `pending_review` manifest.
- Machine 1 verification passed on 2026-12-03:
  - Standalone E2E test: 1 file passed, 1 test passed.
  - Targeted regression suite: 6 files passed, 48 tests passed (23.07s).
  - Covered the E2E composition, XOSOMB HTTPS transport, capture execution worker, XOSOMB execution adapter, shared HTTPS transport and DNS resolver.
- Verification is limited to deterministic offline loopback integration and the listed targeted tests. It does not establish live XOSOMB connectivity, production DNS/egress behavior, production deployment readiness, or external publisher authorization.
  
## Implementation acceptance

- The optional resolver seam defaults to the existing shared resolver and does not change production behavior.
- The new integration test is offline, deterministic, and uses only loopback.
- The test uses the real shared pinned HTTPS hop and observes the real socket peer.
- No production policy is loosened to accommodate localhost.
- Targeted existing XOSOMB transport, adapter, and shared HTTPS tests remain green on Machine 1.
