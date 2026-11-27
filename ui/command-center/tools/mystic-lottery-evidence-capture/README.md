# Mystic Lottery Evidence Capture Worker

This directory contains the first server-side orchestration layer for controlled evidence capture.

## Current boundary

- The worker validates a capture request before invoking an injected transport.
- It accepts exact response entity bytes, enforces a second byte-size check, computes SHA-256 itself, and derives a content-addressed object key.
- It validates the request/manifest pair before writing evidence.
- It requires an immutable-store adapter and an append-only audit adapter to be injected.
- Successful manifests remain `pending_review`; this worker does not approve publishers, issuer identities, stations or lottery definitions.
- No HTTP route, scheduler, UI action, production network transport or production persistence adapter is registered.

## Security-critical transport contract

A transport adapter is not interchangeable with an ordinary HTTP fetch. Before any live source can be captured, its implementation must resolve every hostname, reject all non-public IPv4/IPv6 answers, pin the selected public address for the TLS connection, preserve the original hostname for TLS verification/SNI, disable automatic redirects, and re-run the full policy for each redirect. It must also enforce HTTPS-only URLs, safe ports, response timeouts, redirect limits and streaming byte limits. DNS rebinding must not permit the connected address to differ from the address that was checked.

The worker validates the returned URL/redirect metadata and byte count, but those checks cannot prove that the transport enforced DNS/IP policy. Therefore a live network transport and a runnable service are deliberately not included in this first slice.

## DNS resolution primitive

`LotteryEvidenceCaptureDnsResolver.ts` now provides an injectable DNS-resolution boundary:

- validates HTTPS URL policy before performing DNS;
- requests the complete A/AAAA answer set (not only the first record);
- rejects the entire answer set if any address is non-public, malformed, or has mismatched family metadata;
- returns an immutable destination containing the original TLS hostname, all validated answers, and a deterministic `pinnedAddress`;
- handles public literal-IP destinations without a DNS lookup and normalizes resolver failures without leaking internal resolver details.

This is still **not a production HTTP transport**. The eventual socket adapter must connect directly to `pinnedAddress` without resolving the hostname again, while using `tlsServername` for SNI and certificate hostname verification. It must repeat this resolution-and-validation boundary independently for every redirect. The DNS resolver tests use injected deterministic answers and do not access the network.

## Pinned HTTPS transport adapter

`LotteryEvidenceCaptureHttpsTransport.ts` adds an injectable HTTPS transport adapter:

- resolves and validates the destination independently for each redirect hop;
- passes the immutable pinned destination to a single-hop HTTPS request;
- connects using a custom Node lookup callback that returns only the vetted IP, while retaining the original hostname for the HTTP Host header and TLS certificate identity/SNI;
- leaves Node certificate verification enabled and never disables TLS verification;
- follows redirects manually, rejects unsafe schemes/ports before resolving the next host, and enforces the configured redirect count;
- uses a total request timeout via `AbortSignal.timeout`, requests identity encoding, rejects oversized declared bodies, and enforces the byte ceiling while streaming.

The production single-hop adapter is `requestLotteryEvidenceCapturePinnedHttpsHop`. Tests inject DNS answers and a fake hop requester; they verify per-hop pin selection and redirect policy without opening internet connections. A real socket-level integration test against a controlled TLS fixture is still required before enabling this adapter in a production service. No route, scheduler, or production persistence adapter is registered.

## Persistence contract

The immutable store must atomically create content-addressed objects without overwriting existing bytes. The audit sink must durably append capture events and expose no update/delete operation. If audit append fails after object storage succeeds, the object may remain as an unreferenced immutable object; a later reconciliation process must detect such orphans without deleting evidence automatically.

The current tests use synthetic bytes and in-memory fakes only. They do not access the internet or assert any real lottery publisher identity.

## Network policy primitives

`LotteryEvidenceCaptureNetworkPolicy.ts` provides conservative, independently tested policy checks for outbound capture adapters:

- rejects IPv4 private, loopback, link-local, carrier-grade NAT, documentation, benchmarking, multicast and reserved ranges;
- permits only IPv6 global-unicast space, while excluding special-purpose, 6to4 and documentation ranges (including 2001:db8::/32);
- rejects IPv4-mapped IPv6, malformed addresses and DNS answer sets containing even one non-public address;
- requires HTTPS, rejects URL credentials, local/internal, reserved and onion hostnames (including trailing-dot localhost) and non-standard ports.

These helpers are policy primitives, **not an HTTP transport**. A future adapter must call the URL check before DNS, validate the complete DNS answer set, pin a vetted address to the actual TLS connection while retaining hostname verification/SNI, and repeat the complete process for every redirect. It must also defend against DNS changes between validation and connection. The helper alone cannot enforce any of those connection-level guarantees.

## HTTPS adapter socket contract tests

`LotteryEvidenceCaptureHttpsAdapter.test.ts` exercises the production single-hop adapter at the Node HTTPS request boundary. It verifies that the request uses the original DNS hostname for TLS SNI and the HTTP Host header, that the injected lookup callback returns only the selected pinned address, that TLS verification is not disabled, and that oversized streamed bodies destroy the response and reject. The test uses a mocked Node HTTPS request boundary; it is not a real TLS handshake or live socket integration test. A controlled local TLS server test remains a separate prerequisite before production activation.
