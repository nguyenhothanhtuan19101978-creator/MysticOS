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

## Persistence contract

The immutable store must atomically create content-addressed objects without overwriting existing bytes. The audit sink must durably append capture events and expose no update/delete operation. If audit append fails after object storage succeeds, the object may remain as an unreferenced immutable object; a later reconciliation process must detect such orphans without deleting evidence automatically.

The current tests use synthetic bytes and in-memory fakes only. They do not access the internet or assert any real lottery publisher identity.
