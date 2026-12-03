# XOSOMB transport security contract audit

Status: P5.DO.3c.13 implementation verified on Machine 1 (7 files / 117 tests passed, 0 skipped). P5.DO.3c.14 readiness review completed; production remains blocked.
Scope: P5.DO.3c.10–3c.13. This document does not authorize live capture or source activation.

## Existing shared network primitives

The repository already contains reusable shared HTTPS primitives:

- `LotteryEvidenceCaptureNetworkPolicy.ts` rejects unsafe HTTPS destinations and validates the complete DNS answer set. The address policy rejects the configured non-public, special-use, malformed and reserved ranges.
- `LotteryEvidenceCaptureDnsResolver.ts` resolves A/AAAA answers with `lookup(..., { all: true, verbatim: true })`, validates every answer, and returns an immutable destination with a deterministic `pinnedAddress`.
- `requestLotteryEvidenceCapturePinnedHttpsHop` passes a custom Node HTTPS lookup callback that returns only that pinned address. It preserves the original hostname for Host, TLS SNI and default certificate verification; it does not disable `rejectUnauthorized`.
- `LotteryEvidenceCaptureHttpsTransport` manually follows the supported redirect statuses, resolves and pins each destination again, enforces the redirect limit, and uses the single-hop request adapter's streaming byte limit and timeout.

These primitives are useful shared infrastructure and must be reused rather than duplicated.

## XOSOMB-specific contract gap

The generic HTTPS transport is not yet a drop-in implementation of `XosombCaptureTransport`:

1. Its current policy has a hostname allowlist, but no per-hop `authorizeRedirect(url)` callback. Host-level allowlisting is not equivalent to the XOSOMB authorization's exact origin + path + method + media-type scope.
2. Its generic response does not expose the DNS answer set and selected pinned address for each hop. The XOSOMB adapter therefore cannot independently validate a per-hop connection receipt.
3. The DNS resolver call itself has no explicit bounded timeout in its interface. The HTTPS socket timeout does not prove DNS resolution is bounded.
4. The socket helper applies a timeout per hop. A future transport must define whether the configured timeout is a per-hop or whole-capture deadline and enforce the chosen semantics consistently.

Do not wire this generic transport directly into XOSOMB until these gaps are addressed.

## Contract hardening in this change

`XosombCaptureHttpResponse` now requires `transportTrace`, with exactly one receipt for the initial request and every followed redirect. Each receipt contains:

- the exact URL for that hop;
- the complete DNS answer set;
- the numeric address used by the connection.

The XOSOMB adapter checks that trace length and URL sequence match the redirect chain, rejects empty or malformed DNS sets, validates every full answer set with the injected shared address policy, and requires the connected address to be one of the validated answers.

The transport contract continues to require manual redirects, per-hop authorization before network access, complete DNS-set validation, pinning the selected address to the socket, TLS hostname verification, streaming byte limits and timeout enforcement.

**Important assurance boundary:** the trace is an auditable transport assertion, not cryptographic proof of the socket's remote address. Production approval still requires a concrete implementation and conformance tests that observe the actual connected peer, TLS verification, DNS behavior, redirect gating, timeout and streaming-abort behavior.

## Explicitly not approved by this audit

- No live XOSOMB request or network capture.
- No approval of the XOSOMB publisher or permission evidence.
- No registry/access-policy change.
- No AZ24 validator, worker or allowlist change.
- No parser promotion, result validation or research activation.
- No production route, scheduler or deployment enablement.

## Acceptance criteria for the concrete XOSOMB transport

1. Reuse `resolveLotteryEvidenceCaptureDestination` and `requestLotteryEvidenceCapturePinnedHttpsHop`; do not implement a second DNS/IP classifier or socket pinning mechanism.
2. Invoke `authorizeRedirect` on the initial URL and each resolved redirect destination before DNS or socket activity.
3. Resolve every hop independently, reject the entire DNS answer set if any answer is non-public, and connect only to the selected validated address without a second lookup.
4. Retain hostname-based TLS SNI, Host header and default certificate verification.
5. Manually process redirects only; enforce both the redirect count and XOSOMB exact-origin/path authorization.
6. Enforce a clearly defined overall deadline (including DNS) and a streaming byte ceiling; do not transparently decompress response bytes.
7. Return a complete per-hop transport trace matching the actual resolution and socket pin.
8. Add deterministic tests plus local-socket conformance tests for success, TLS hostname mismatch, redirect authorization before DNS, DNS rebinding, malformed/mixed DNS answers, timeout and oversized streaming bodies.
9. Keep the resulting evidence manifest `pending_review`; a successful HTTPS capture is not source authenticity or draw-result validation.

## P5.DO.3c.11 implementation status

A concrete XOSOMB-specific transport has been added in
`XosombLotteryEvidenceCaptureHttpsTransport.ts`. It reuses the shared DNS
resolver and pinned HTTPS hop implementation, checks exact origin and the
authorization callback for the initial URL and every redirect before DNS,
revalidates every DNS answer set, applies one overall deadline across DNS and
all HTTP hops, and returns the per-hop trace required by the XOSOMB adapter.
Deterministic tests cover initial authorization, redirect authorization before
DNS, origin changes, mixed DNS answers, trace generation and a stalled DNS
deadline.

This is an integration milestone, not production approval. The timeout race
bounds how long the caller waits, but the DNS resolver API does not accept an
AbortSignal, so a stalled system DNS operation itself cannot currently be
cancelled. The shared pinned socket helper enforces a pinned lookup and normal
TLS verification, but the returned connectedAddress is the selected pin
reported by this transport; it is not independently observed from the kernel
socket's remote peer. Local-socket conformance tests are still required to
verify the actual peer, TLS hostname mismatch rejection, response streaming
abort and end-to-end deadline behavior. Do not enable live capture until these
limitations are closed and the new tests pass on Machine 1.

## P5.DO.3c.12 socket-peer verification

The shared pinned HTTPS hop now reads the established TLS socket's
`remoteAddress`, normalizes IPv4-mapped IPv6 notation, and rejects the response
unless that observed peer is a valid IP equal to the prevalidated pinned
address. The hop result carries this observed address; the XOSOMB transport
uses it in the per-hop trace and independently checks it against the selected
DNS pin. A regression test supplies a mismatched socket peer and requires the
hop to fail before returning response bytes.

This closes the previous gap where `connectedAddress` was merely copied from
the selected DNS pin. It does not replace end-to-end local TLS conformance:
the existing trusted-certificate and hostname-mismatch integration tests are
conditional on OpenSSL availability and were skipped in the reported Machine 1
run. Those tests must execute (or be replaced with an equivalent deterministic
local certificate fixture) before production approval. DNS cancellation is
also still outstanding: the overall deadline bounds caller wait but does not
cancel the underlying system resolver operation.


## P5.DO.3c.13 DNS cancellation and deterministic TLS fixtures

The shared DNS resolver now uses a fresh `node:dns/promises.Resolver` per hostname and issues A and AAAA queries through that resolver. The resolver accepts an `AbortSignal`; abort invokes `Resolver.cancel()`, cancelling outstanding c-ares DNS queries for that capture without affecting other captures. Both the shared transport and XOSOMB transport propagate their single overall deadline signal into DNS resolution. The shared transport also passes only the remaining deadline to each HTTPS hop.

A resolver-factory seam supports deterministic cancellation tests. Tests assert that abort calls the resolver's cancellation method and that both shared and XOSOMB transports abort a stalled DNS operation when the overall deadline expires.

The local TLS conformance tests no longer invoke the external OpenSSL executable. They use a static, test-only self-signed CA/server certificate fixture with SAN `issuer-one.example.vn`, trusted only by the injected test request. The same fixture exercises successful hostname verification and rejection of a mismatched hostname. The fixture private key is test-only and must never be reused outside tests.

This closes the implementation gaps identified in 3c.12, subject to Machine 1 test execution. A passing deterministic fixture verifies Node TLS behavior against the local test server; it does not establish that a particular production deployment's CA store, DNS environment, or network egress configuration is correct. No live capture or production approval is implied.


## P5.DO.3c.14 production readiness review

The P5.DO.3c.13 targeted Machine 1 regression was reported as 7 test files and
117 tests passed, with zero failures and zero skips. The test result closes the
implementation-verification condition for the transport hardening slice; it
does not establish production readiness.

The full readiness decision and blocking conditions are recorded in
`XOSOMB_PRODUCTION_READINESS_REVIEW.md`. In brief, publisher permission and
source approval are not established, no production composition root or service
is enabled, XOSOMB-specific child-process crash recovery remains to be proven,
filesystem directory-entry crash durability needs an explicit guarantee, signed
audit checkpoints have no independent operational archive, and deployment
environment/operations controls remain unverified.

No live capture, source activation, scheduler, route, parser promotion or
research activation is authorized by this review.
