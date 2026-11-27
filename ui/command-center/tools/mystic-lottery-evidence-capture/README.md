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

The production single-hop adapter is `requestLotteryEvidenceCapturePinnedHttpsHop`. Transport tests inject DNS answers and a fake hop requester to verify per-hop pin selection and redirect policy without opening internet connections. The adapter tests also include a real loopback TLS server: an ephemeral self-signed test certificate is trusted only by that test request, the socket lookup is pinned to 127.0.0.1, a matching SAN must complete the handshake, and a mismatched hostname must fail certificate verification. These socket tests use the OpenSSL CLI to generate an ephemeral test certificate and are skipped when OpenSSL is unavailable. This validates the Node HTTPS socket/TLS boundary, but it does not authorize production activation: a deployment-level test of its actual runtime/network environment and the production DNS resolver remains required. No route, scheduler, or production persistence adapter is registered.

## Persistence contract

The immutable store must atomically create content-addressed objects without overwriting existing bytes. The audit sink must durably append capture events and expose no update/delete operation. If audit append fails after object storage succeeds, the object may remain as an unreferenced immutable object; a later reconciliation process must detect such orphans without deleting evidence automatically.

The worker and persistence-contract tests use synthetic bytes and in-memory fakes. The adapter's TLS integration tests open only a loopback socket; no test accesses the internet or asserts any real lottery publisher identity.

## Network policy primitives

`LotteryEvidenceCaptureNetworkPolicy.ts` provides conservative, independently tested policy checks for outbound capture adapters:

- rejects IPv4 private, loopback, link-local, carrier-grade NAT, documentation, benchmarking, multicast and reserved ranges;
- permits only IPv6 global-unicast space, while excluding special-purpose, 6to4 and documentation ranges (including 2001:db8::/32);
- rejects IPv4-mapped IPv6, malformed addresses and DNS answer sets containing even one non-public address;
- requires HTTPS, rejects URL credentials, local/internal, reserved and onion hostnames (including trailing-dot localhost) and non-standard ports.

These helpers are policy primitives, **not an HTTP transport**. A future adapter must call the URL check before DNS, validate the complete DNS answer set, pin a vetted address to the actual TLS connection while retaining hostname verification/SNI, and repeat the complete process for every redirect. It must also defend against DNS changes between validation and connection. The helper alone cannot enforce any of those connection-level guarantees.

## HTTPS adapter socket contract tests

`LotteryEvidenceCaptureHttpsAdapter.test.ts` covers both the deterministic Node HTTPS request boundary and a real local socket. The mock-boundary tests verify the original DNS hostname for TLS SNI and the HTTP Host header, the pinned lookup result, default TLS verification settings, and rejection of oversized streamed bodies. The local integration tests start a loopback HTTPS server with an ephemeral certificate, inject trust for that certificate only into the test request, and exercise a real TLS handshake through the adapter's pinned lookup callback. They assert success for the matching SAN and rejection for a hostname mismatch. The local fixture is generated with the OpenSSL CLI; those two integration tests are skipped if OpenSSL is unavailable.


## Capture-attempt idempotency contract (ledger contract; Worker integration pending)

`LotteryEvidenceCaptureAttemptLedger.ts` defines the persistence boundary for retry-safe capture attempts:

- A caller supplies a stable `captureAttemptId` and reuses it only when retrying that same intentional capture. A deliberate recapture gets a new ID; `requestId` alone is not an attempt identity.
- `fingerprintLotteryEvidenceCaptureRequest()` hashes a fixed-order serialization of the validated request fields. Caller object-property insertion order cannot change the fingerprint.
- The ledger atomically reserves the attempt ID against that fingerprint. Reusing an ID with a different fingerprint is a conflict.
- The only permitted state progression is `reserved → stored → audited`. Adapters must implement durable compare-and-swap using the record revision.
- `markStored` must atomically persist the content hash, content-addressed storage key, and complete manifest. This allows a later recovery worker to reproduce the audit event without refetching or rebuilding metadata from a changed response.
- Repeating an identical transition is idempotent. Repeating a transition with different content hash, storage key, or manifest is a conflict.

The ledger contract and deterministic fingerprint tests are implemented. The Worker audit interface now requires the sink to deduplicate by `idempotencyKey` and reject key reuse with a different event; this is an adapter contract, not proof that a concrete sink enforces it. A durable ledger adapter, crash-recovery worker integration, concrete idempotent audit-sink adapter, and orphan reconciliation reader are still absent. The current Worker still creates a fresh capture ID per invocation, so end-to-end retry idempotency is **not** provided. Production activation remains disabled until those pieces and their concurrency/failure behavior are implemented and verified.


## SQLite attempt ledger (single-host durable adapter)

`SqliteLotteryEvidenceCaptureAttemptLedger.ts` implements the attempt-ledger contract using Node's `node:sqlite`:

- Requires a persistent database path; in-memory databases are rejected.
- Enables WAL and a bounded SQLite busy timeout. Claim and transition operations run inside `BEGIN IMMEDIATE` transactions.
- Atomically claims an absent attempt ID. A matching live lease returns `in_progress`; an expired lease can be reclaimed with a new lease token and incremented revision. A mismatched request fingerprint is always a conflict.
- Every state-changing write checks the expected revision and lease token. This fences a stale worker after another worker reclaims the attempt.
- Persists the complete manifest, content hash and storage key in the same transaction as the `reserved → stored` transition.
- Supports lease renewal and the `stored → audited` transition. A stored attempt can be reclaimed after lease expiry so a future recovery worker can replay the audit without fetching the source again.

**Deployment boundary:** this is a single-host SQLite adapter, not a distributed or multi-host lock service. All worker processes on one host must use the same persistent database file on storage with correct SQLite locking semantics. It is not yet wired into `LotteryEvidenceCaptureWorker`; no production capture route or scheduler is enabled. The adapter tests cover independent connections, concurrent claims, expired-lease takeover, stale-token fencing, and restart persistence. A concrete immutable store, idempotent audit sink, recovery orchestration, and deployment persistence validation remain separate requirements.
