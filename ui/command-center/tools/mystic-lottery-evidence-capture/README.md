# Mystic Lottery Evidence Capture Worker

## Current P1-A2 architecture decision — 2027-01-01

**Approved direction; not yet implemented or qualified:** the `MysticOSSupervisor` service is to run as `BUSADMIN\pc`, and its Node child is to inherit that service process's account security context. The prior dedicated `MysticLotteryWorker` / restricted-token launch design is superseded as the target architecture. This does not authorize deletion of any existing Worker account or credential artifacts.

The Worker command protocol is to use bounded JSON-lines over redirected standard handles: parent requests on child `stdin`, protocol-only frames on child `stdout`, and a distinct `stderr` diagnostic channel. The native launcher must restrict inheritance to the exact child standard handles and preserve suspended launch, Job Object admission, process-incarnation journaling, readiness validation, EOF/drain and fencing. The separate Object Publication Pipe remains required; there is no filesystem-write fallback.

Using `BUSADMIN\pc` removes the Supervisor/Worker token privilege boundary. Job Object containment does not restore that isolation. Effective access to journal, Trust, signing custody, Data Root, object store, control resources and publication IPC must be reviewed without silently widening ACLs. A service logon token for this account is not necessarily the same interactive-session token or desktop, and the prior USER32 issue is not thereby resolved.

At this decision checkpoint, current native source still asserts `NT SERVICE\MysticOSSupervisor`, acquires a restricted Worker token, and uses WorkerCommand named-pipe JSONL. No source, service configuration, ACL, credential, service state or Worker runtime was changed by this documentation update. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**. The older sections below retain historical evidence and are superseded only where they conflict with this amendment.

This directory contains the first server-side orchestration layer for controlled evidence capture.

## Current boundary

- The worker validates a capture request before invoking an injected transport.
- It accepts exact response entity bytes, enforces a second byte-size check, computes SHA-256 itself, and derives a content-addressed object key.
- It validates the request/manifest pair before writing evidence.
- It requires a durable attempt-ledger adapter, an immutable-store adapter and an append-only audit adapter to be injected.
- Successful manifests remain `pending_review`; this worker does not approve publishers, issuer identities, stations or lottery definitions.
- No HTTP route, scheduler, UI action, production network transport or production service wiring is registered. Concrete local persistence adapters exist, but are not enabled by a running service.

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

The DNS resolver is a shared policy primitive, not a standalone HTTP client. The concrete shared and XOSOMB HTTPS transports consume its pinned destination and connect without resolving the hostname again, while retaining `tlsServername` for SNI and certificate hostname verification. Each redirect is independently resolved and validated. Resolver tests use deterministic injected answers; they do not query the public internet.

## Pinned HTTPS transport adapter

`LotteryEvidenceCaptureHttpsTransport.ts` adds an injectable HTTPS transport adapter:

- resolves and validates the destination independently for each redirect hop;
- passes the immutable pinned destination to a single-hop HTTPS request;
- connects using a custom Node lookup callback that returns only the vetted IP, while retaining the original hostname for the HTTP Host header and TLS certificate identity/SNI;
- leaves Node certificate verification enabled and never disables TLS verification;
- follows redirects manually, rejects unsafe schemes/ports before resolving the next host, and enforces the configured redirect count;
- uses a total request timeout via `AbortSignal.timeout`, requests identity encoding, rejects oversized declared bodies, and enforces the byte ceiling while streaming.

The production single-hop adapter is `requestLotteryEvidenceCapturePinnedHttpsHop`. Transport tests inject DNS answers and a fake hop requester to verify per-hop pin selection and redirect policy without opening internet connections. The adapter tests also include real loopback TLS handshakes using a static, test-only certificate fixture trusted only by the injected test request; a matching SAN succeeds and a mismatched hostname fails certificate verification. These deterministic TLS tests no longer depend on the OpenSSL executable. The XOSOMB-specific transport adds exact-origin/path authorization before DNS, a per-hop connection trace, and one overall deadline with cancellable DNS. Machine 1 reported the targeted 3c.13 regression at 7 files / 117 tests passed, 0 skipped. This does not authorize production activation: deployment-level DNS, egress, CA, persistence and recovery validation remain required. No route, scheduler or production service composition is registered.

## Persistence contract

The immutable store must atomically create content-addressed objects without overwriting existing bytes. The audit sink must durably append capture events and expose no update/delete operation. If audit append fails after object storage succeeds, the object may remain as an unreferenced immutable object; a later reconciliation process must detect such orphans without deleting evidence automatically.

The worker contract tests use synthetic bytes and in-memory fakes. Dedicated adapter tests exercise the concrete local persistence implementations, including one end-to-end worker test using the SQLite ledger, SQLite audit sink and filesystem object store together. The adapter's TLS integration tests open only a loopback socket; no test accesses the internet or asserts any real lottery publisher identity.

## Network policy primitives

`LotteryEvidenceCaptureNetworkPolicy.ts` provides conservative, independently tested policy checks for outbound capture adapters:

- rejects IPv4 private, loopback, link-local, carrier-grade NAT, documentation, benchmarking, multicast and reserved ranges;
- permits only IPv6 global-unicast space, while excluding special-purpose, 6to4 and documentation ranges (including 2001:db8::/32);
- rejects IPv4-mapped IPv6, malformed addresses and DNS answer sets containing even one non-public address;
- requires HTTPS, rejects URL credentials, local/internal, reserved and onion hostnames (including trailing-dot localhost) and non-standard ports.

These helpers remain policy primitives rather than a complete transport by themselves. `LotteryEvidenceCaptureHttpsTransport.ts` and `XosombLotteryEvidenceCaptureHttpsTransport.ts` compose them with pinned TLS sockets, per-hop DNS validation and redirect handling. The XOSOMB transport additionally enforces its authorization callback before DNS and records the observed socket peer. A deployment must still wire the intended shared validator and verify the actual runtime/network environment.

## HTTPS adapter socket contract tests

`LotteryEvidenceCaptureHttpsAdapter.test.ts` covers both the deterministic Node HTTPS request boundary and a real local socket. The mock-boundary tests verify the original DNS hostname for TLS SNI and the HTTP Host header, the pinned lookup result, default TLS verification settings, and rejection of oversized streamed bodies. The local integration tests use a static, test-only certificate, inject trust for that certificate only into the test request, and exercise a real TLS handshake through the adapter's pinned lookup callback. They assert success for the matching SAN and rejection for a hostname mismatch. The fixture is deterministic and does not require the OpenSSL CLI.

## Capture-attempt idempotency and crash recovery

`LotteryEvidenceCaptureWorker.ts` now requires a durable attempt ledger and a caller-supplied stable `captureAttemptId`:

- The caller reuses the same attempt ID only for retries of the same intentional capture. A deliberate recapture requires a new ID.
- The worker fingerprints the validated request using a fixed-order serialization. Reusing an attempt ID for a different request is rejected before network access.
- The worker atomically reserves the attempt with a lease. A live lease prevents a second worker from running the same attempt; an expired lease can be reclaimed with a new token, fencing the previous worker from ledger transitions.
- The attempt ID is also the manifest `captureId` and audit `idempotencyKey`, so retries retain one stable identity.
- The worker persists the complete manifest, content hash and content-addressed storage key in the `reserved → stored` transition before appending audit.
- If a process stops after storage but before audit completion, a later lease owner reads the persisted manifest and replays the idempotent audit append without refetching the source or rewriting the evidence object.
- Once the ledger is `audited`, a retry returns the persisted result without network, storage or duplicate audit work.

The worker renews its lease after the bounded network request and again before audit. `leaseDurationMs` must exceed the configured transport timeout. The lease token factory must produce a fresh, unpredictable token for every invocation; the lease owner identifies the worker instance, not the attempt.

The audit sink must durably deduplicate by idempotency key and reject key reuse with a different event. `SqliteLotteryEvidenceCaptureAuditSink.ts` now provides a concrete single-host implementation. If immutable storage succeeds but the ledger transition fails, an unreferenced content-addressed object may remain; reconciliation must detect such orphans without deleting evidence automatically.

## SQLite attempt ledger (single-host durable adapter)

`SqliteLotteryEvidenceCaptureAttemptLedger.ts` implements the attempt-ledger contract using Node's `node:sqlite`:

- Requires a persistent database path; in-memory databases are rejected.
- Enables WAL and a bounded SQLite busy timeout. Claim and transition operations run inside `BEGIN IMMEDIATE` transactions.
- Atomically claims an absent attempt ID. A matching live lease returns `in_progress`; an expired lease can be reclaimed with a new lease token and incremented revision. A mismatched request fingerprint is always a conflict.
- Every state-changing write checks the expected revision and lease token. This fences a stale worker after another worker reclaims the attempt.
- Persists the complete manifest, content hash and storage key in the same transaction as the `reserved → stored` transition.
- Supports lease renewal and the `stored → audited` transition. A stored attempt can be reclaimed after lease expiry so a future recovery worker can replay the audit without fetching the source again.

**Deployment boundary:** this is a single-host SQLite adapter, not a distributed or multi-host lock service. All worker processes on one host must use the same persistent database file on storage with correct SQLite locking semantics. `LotteryEvidenceCaptureWorker` now uses the ledger for stable attempt identity, lease fencing, stored-state recovery, and idempotent audit replay. Adapter tests cover independent connections, an actual competing Node process holding a SQLite write lock, expired-lease takeover, stale-token fencing, and restart persistence. Worker recovery tests additionally start the real worker in a child Node process, wait until the SQLite row is durably `stored` and the audit callback is entered, kill that process, then start a fresh worker process. The recovery process must append the audit and reach `audited` without invoking transport or immutable storage again. This is a process-level crash test using synthetic fixtures.

## Concrete local persistence adapters (single-host)

`FileSystemLotteryEvidenceCaptureImmutableStore.ts` provides a content-addressed filesystem object store:

- Accepts only canonical `sha256/xx/<64-hex-digest>` keys and verifies the declared digest against the exact supplied bytes.
- Writes a unique temporary file in the destination shard, flushes the file, and publishes it with an atomic hard link that cannot overwrite an existing object.
- Concurrent writers for identical bytes converge on the same object; an existing object is re-read and byte-compared. A conflicting object, symlinked root/hash/shard directory, traversal key or digest mismatch is rejected.
- The configured root and its parent directories must be controlled by the service account. The target filesystem must support same-volume atomic hard links. Keep the object root on persistent local storage with appropriate backup, access-control and capacity policies.

`SqliteLotteryEvidenceCaptureAuditSink.ts` provides a durable, append-only, idempotent audit store:

- Uses a persistent SQLite database, WAL, `synchronous=FULL`, a bounded busy timeout and a unique idempotency key.
- Canonicalizes event JSON so property insertion order does not affect retry equality. An identical retry succeeds without inserting another event; reuse of a key for different event content fails.
- Database triggers reject UPDATE and DELETE operations on the audit table. The adapter exposes append and read operations, but no mutation API.
- Like the attempt ledger, it is a single-host adapter. All writers must share the same persistent database file and SQLite-compatible local storage. Database-file access by privileged operators remains an infrastructure trust boundary.

`LotteryEvidenceCapturePersistenceAdapters.integration.test.ts` exercises the real worker with the SQLite attempt ledger, filesystem object store and SQLite audit sink together. These adapters are concrete local implementations, not proof of deployment readiness: the service still needs secure configuration, backup/restore and retention procedures, access controls, monitoring, disk-capacity handling, reconciliation for orphaned objects, and deployment-specific crash/durability validation. No production route, scheduler or UI entry point is enabled.

### Filesystem durability capability report (Windows target)

`FileSystemLotteryEvidenceCaptureImmutableStore.getDurabilityCapabilities()` reports the adapter's implemented guarantees without overstating them:

- file contents are flushed through the opened file handle's `sync()`;
- publication uses a same-directory hard link for atomic no-overwrite behavior on supported filesystems;
- directory-entry sync is **not provided** by this adapter;
- host/power-loss durability is **not proven**.

Windows with an NTFS production volume is confirmed. By the P5.DO.3c.14b.3 operator decision, retain the current file-handle sync plus same-directory atomic hard-link no-overwrite implementation; do not add an unverified directory-flush workaround. The production capability report remains `directoryEntrySync: not-provided` and `hostPowerLossDurability: not-proven`. NTFS and process-crash recovery do not prove directory-entry survival after sudden power loss. Do not enable live capture on the assumption that this adapter is power-loss durable. See `XOSOMB_FILESYSTEM_DURABILITY_REVIEW.md` and `XOSOMB_PRODUCTION_READINESS_REVIEW.md` for the accepted limitation and remaining production gates.

## Read-only orphan reconciliation

`LotteryEvidenceCaptureOrphanReconciler.ts` compares a complete SQLite attempt inventory with the published filesystem object inventory:

- Reports published content-addressed objects that are not referenced by any `stored` or `audited` attempt. This includes the expected crash window where an object was published but the ledger never reached `stored`.
- Reports `stored`/`audited` ledger records whose referenced object key is absent.
- Ignores `reserved` attempts as references because they have not durably committed an object key.
- The filesystem inventory fails closed on unexpected root entries, malformed shard/object names and symbolic links. Crash-left `.pending-<uuid>` temporary files are excluded from the published-object inventory and are never deleted by the scan.
- Reconciliation is read-only: it does not delete, rewrite, quarantine, or repair evidence. It checks key presence only; it does not re-hash every object or establish byte integrity.

For byte-level verification, `FileSystemLotteryEvidenceCaptureImmutableStore.verifyObjectIntegrity()` performs a separate read-only SHA-256 scan of every published object and reports verified keys plus `corrupt`/`unreadable` findings. It never repairs, deletes, or quarantines objects. Run it during a quiescent maintenance window; it is an I/O-intensive full read of the object store. Inventory-shape violations and symlinked entries still fail closed.

- Run it against the same single-host persistent SQLite database and object root used by the worker. A live concurrent capture can make a point-in-time report temporarily show an object as orphaned between filesystem publication and the ledger's `stored` transition. Re-run after active workers settle before treating a finding as persistent.

This is an inventory primitive, not an automatically scheduled production job. Findings require operator review and a separately authorized retention/recovery procedure.

## Chronological audit hash chain (integrity layer v2 — initial implementation)

The SQLite audit sink now commits each audit event and its chronological chain record in the same `BEGIN IMMEDIATE` transaction:

- Each canonical audit event is SHA-256 hashed.
- Chain records contain a monotonic sequence, idempotency key, event hash, previous chain hash, chain hash, and algorithm version.
- The chain uses a fixed all-zero genesis hash and domain-separated canonical JSON for its hash inputs.
- Chain rows have append-only UPDATE/DELETE triggers. Audit rows and chain rows are committed atomically.
- `verifyChain()` checks event hashes, chain links, sequence continuity, supported algorithm version, and audit-event/chain-record count consistency.
- Existing databases that predate the chain table receive a deterministic one-time backfill ordered by persisted append timestamp then idempotency key. If a chain table already exists, startup does not silently repair missing or mismatched chain entries.
- Idempotent retries do not create another chain sequence.

**Independent signed Merkle checkpoints (integrity layer v3 — primitive and SQLite verification contract):**

- `LotteryEvidenceCaptureAuditCheckpoint.ts` builds a deterministic, domain-separated SHA-256 Merkle tree from ordered chain records. Odd-width levels duplicate the final node; an explicit domain-separated empty root is used for an empty chain.
- Checkpoints bind the schema/algorithm version, sequence, Merkle root, chain head hash and issue time. They are signed with Ed25519; verification requires the corresponding public key.
- `SqliteLotteryEvidenceCaptureAuditSink.createCheckpoint(privateKey)` refuses to checkpoint an invalid local chain and returns a signed checkpoint document.
- `verifyCheckpoint(checkpoint, publicKey)` validates the signature, verifies the current SQLite chain and compares the checkpoint's historical prefix root and head hash. New valid records appended after the checkpoint do not invalidate that earlier checkpoint.
- A test rewrites a persisted event and recomputes both its event hash and chain hash. The ordinary SQLite chain verifier accepts the internally consistent rewrite, while the independently signed checkpoint detects the changed Merkle root and head hash.

**Trust boundary and deployment requirements:** the returned checkpoint document MUST be retained outside the SQLite database (for example, in a separately permissioned append-only object store, offline evidence archive or independent timestamping service). The Ed25519 private key must be protected separately from the database host; verifiers need a trusted public key. Storing the checkpoint beside the database or allowing the same privileged actor to replace both does not create an independent trust boundary. The current code provides signing and verification primitives only: it does not provision keys, publish checkpoints, timestamp them with a trusted third party, rotate keys, or activate a production scheduler/service. A compromised signing key or an attacker able to rewrite the external checkpoint and its trust configuration remains outside this protection. The feature is not production-activated and must pass the dedicated tests and full build on the development machine before further layers are added.

## XOSOMB production readiness decision

Machine 1 has separately verified the XOSOMB child-process recovery suite (10/10) and the persistence/durability regression suite (5 files, 33 tests passed). Earlier transport/security regression evidence is 7 files / 117 tests passed / 0 skipped. These are targeted test results, not production approval. See `XOSOMB_PRODUCTION_READINESS_REVIEW.md` for current blockers: publisher permission, production service wiring, accepted-but-unproven NTFS directory-entry durability, coordinated backup/restore, external audit checkpoint retention, and deployment operations. Live capture remains disabled.

## Opt-in pointer-based Worker runtime (synthetic integration)

`LotteryEvidenceCaptureWorkerRuntime.ts` adds a parallel, explicitly constructed runtime. It does not change existing `LotteryEvidenceCaptureWorker` construction or silently switch existing callers to the activation pointer.

The runtime:

- The activation pointer's `payloadDigest` remains the immutable digest of the seed snapshot registered at promotion. It is not rewritten as audit/archive rows are appended. On startup, the resolver checks that pointer digest against the provider-owned registry row and reopens the exact pair; the orchestrator then exports the complete current SQLite state and verifies audit hash-chain continuity, every archive record/link signature, checkpoint-to-audit prefix consistency, and the signed anchor's audit/archive prefix. Valid appended tail rows are allowed; a broken chain, missing or cross-paired store, malformed entry, bad signature, or anchor-prefix mismatch fails closed. An identical recovery activation retry therefore remains idempotent after live-state growth, without pretending the current snapshot digest is still the seed digest.
- Resolves and verifies the current activation pointer before constructing a Worker.
- Exposes capture through a generation lease, pinning one audit/archive pair for the complete capture operation.
- Supports caller-driven `refresh()` only; it adds no polling timer or scheduler.
- Pauses new admission while checking a refresh. If the authoritative pointer changed, it resolves and constructs the new generation before admitting new work.
- Keeps old handles open while existing operations hold leases. The default drain timeout is 5000ms and can be configured. A timeout reports a warning and a pending-drain disposition; it never force-closes a busy pair.
- Closes a retired pair after its final lease is released. A close failure is surfaced and the pair remains available for reconciliation/retry.
- Fails closed on missing, malformed, stale, substituted or unresolvable pointer state. It never falls back to an older generation.
- Passes the same `sharedDependencies` object into every Worker factory call. The attempt ledger and immutable object store therefore remain outside pair-generation lifecycle; the audit and archive handles come from the resolved pair.

A caller opts in by supplying stable Worker configuration to the typed factory. The factory binds the generation-owned audit/archive handles and reuses the exact shared ledger/object-store references:

```ts
const createWorker = createLotteryEvidenceCaptureWorkerRuntimeFactory({
  ...stableWorkerOptions,
  checkpointArchive: checkpointArchiveSigning,
});

const runtime = new LotteryEvidenceCaptureWorkerRuntime({
  orchestrator: recoveryOrchestrator,
  activationStore,
  sharedDependencies: { attemptLedger, immutableObjectStore },
  createWorker,
});

const startup = await runtime.start(); // fail closed unless verified
const refreshed = await runtime.refresh(); // manual only
const capture = await runtime.capture(request, stableAttemptId);
const stopped = await runtime.stop(); // never force-closes busy handles
```

Here `stableWorkerOptions` contains the stable transport, limits, lease configuration, version/policy identifiers, clock and optional independent-anchor configuration. `checkpointArchiveSigning` contains the trusted-key resolver and runtime-only Ed25519 signing configuration. Keep those stable resources/configuration outside the resolved audit/archive pair.

Tests: `LotteryEvidenceCaptureWorkerRuntime.test.ts` and real SQLite integration scenarios in `LotteryEvidenceCaptureRecoveryOrchestrator.test.ts`. From `ui/command-center`, run the focused cluster checks:

```powershell
npm ls vitest
node .\node_modules\typescript\bin\tsc -p .\tsconfig.lottery-worker.json --noEmit
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureWorkerRuntime.test.ts tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureRecoveryOrchestrator.test.ts
```

Then run the complete capture feature folder before accepting the cluster:

```powershell
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture
```

The runtime is implemented on `main`, but Machine 1 Vitest and TypeScript verification are still required. Pointer-based mode remains opt-in; production cutover requires the full integration suite and an explicitly accepted shadow run. This does not authorize live capture, scheduler, endpoint or production activation.

## P5.DO.3c.28 — Recovery Acceptance & Operational Safety Gate

See [P5_DO_3c_28_RECOVERY_ACCEPTANCE_AND_OPERATIONAL_SAFETY_GATE.md](./P5_DO_3c_28_RECOVERY_ACCEPTANCE_AND_OPERATIONAL_SAFETY_GATE.md) for the recovery outcome matrix, ambiguous-commit and committed-but-unresolvable runbooks, Worker startup/drain safety, acceptance gates, and Machine 2 verification commands.

This is a documentation and operational-safety gate only. The recovery activation pointer runtime remains opt-in; no production activation, live capture, scheduler, endpoint, external destination, or transfer is authorized. Machine 2 baseline results are recorded as operator-supplied evidence in the milestone document. Independent anchor authority, independent archive custody/WORM, measured RPO/RTO, and production service operations remain open.

## P5.DO.3c.28 — read-only recovery diagnostic

`LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.ts` provides a dedicated evidence reader for the activation pointer, target-pair registry, and the audit/archive pair selected by that pointer.

The diagnostic requires the operator to attest that capture admission and all recovery mutations are frozen. It copies each SQLite database and any WAL/SHM sidecars into a private temporary directory, opens only those copies with SQLite read-only mode plus connection-local `query_only`, runs integrity checks, reconstructs the canonical recovery snapshot, and verifies it against an independently supplied signed anchor and trusted public-key resolvers. The report includes the exact pointer and registry identities, immutable seed digest, copied-component hashes, SQLite integrity, current snapshot digest, counts, anchor sequence and verification errors; it does not emit event or archive payload bodies. The seed digest is compared between pointer and registry, while the current snapshot digest is verified against the signed anchor and full chain. They are intentionally distinct because valid append-only activity can advance the active pair after activation.

The module never opens a source SQLite database through SQLite, never writes source DB/WAL/SHM files, and has no pointer mutation, registry mutation, recovery, rollback, retry, Worker activation, or deletion operation. If a source component changes during copying or any identity/trust check fails, the report is `recovery-required`. The independent anchor statement and trusted public-key resolvers must be supplied by the caller; the module does not connect to the anchor provider.

Focused test:

```powershell
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.test.ts
```

Run the worker TypeScript check and complete feature-folder suite before accepting the tool. G5 operational-use readiness remains conditional until those local results are reviewed. This diagnostic is not production activation approval.

## P5.DO.3c.30 — diagnostic source-race hardening

The read-only diagnostic now performs a second full source DB/WAL/SHM manifest verification after reading the temporary copies and completing cryptographic snapshot verification. This is intended to detect source mutation that begins after the initial four-database copy check but before the report is finalized. A deterministic regression test mutates the source audit database from the trusted-anchor resolver during verification and expects `recovery-required` with `diagnostic_source_changed_after_copy:audit.sqlite`.

This additional check narrows the race window; it does not provide an atomic multi-database snapshot, lock SQLite writers, or eliminate the final check-to-return race. The operator's `captureAdmissionFrozen: true` attestation remains mandatory. The new regression test must pass on Machine 2 before this hardening is accepted.

## P5.DO.3c.31 — coordinated quiescence barrier design

See [P5_DO_3c_31_COORDINATED_QUIESCENCE_BARRIER_DESIGN.md](./P5_DO_3c_31_COORDINATED_QUIESCENCE_BARRIER_DESIGN.md) for the design-only proposal to coordinate capture admission, in-flight lease drain, and all evidence-store writers before a read-only diagnostic snapshot. The proposal is not implemented or operationally enabled; all writer call sites must be inventoried and covered before implementation acceptance. Production remains **BLOCKED**.

## P5.DO.3c.31a — quiescence coordinator and lease model

See [P5_DO_3c_31A_QUIESCENCE_COORDINATOR_AND_LEASE_MODEL.md](./P5_DO_3c_31A_QUIESCENCE_COORDINATOR_AND_LEASE_MODEL.md) for the design-only refinement that uses durable process-shared operation leases and a FREEZING/FROZEN state machine instead of holding one SQLite write transaction across normal asynchronous capture work. It covers nested/direct writer calls, constructor-time DDL/backfill, process-crash stale leases and the local-Windows-NTFS single-host boundary. No coordinator or writer integration is implemented; production remains **BLOCKED**.

## P5.DO.3c.31b — adapter and direct-writer integration

See [P5_DO_3c_31B_ADAPTER_AND_DIRECT_WRITER_INTEGRATION.md](./P5_DO_3c_31B_ADAPTER_AND_DIRECT_WRITER_INTEGRATION.md) for the proposed scoped operation context, code-owned participant manifest, adapter/constructor integration, complete Worker/XOSOMB/recovery/checkpoint/anchor operation boundaries, and diagnostic freeze-capability migration. Design only; no writer is gated or operationally frozen. Production remains **BLOCKED**.

## P5.DO.3c.32 — quiescence coordinator core

The isolated coordinator core is in `LotteryEvidenceCaptureQuiescenceCoordinator.ts`, with its static participant allowlist in `LotteryEvidenceCaptureQuiescenceParticipants.ts` and synthetic coverage in `LotteryEvidenceCaptureQuiescenceCoordinator.test.ts`. Machine 2 reported the full feature-folder suite at **37 files / 331 tests passed**, including **11 coordinator tests** (Vitest 4.1.10). Machine 2 also ran `node .\\node_modules\\typescript\\bin\\tsc -p .\\tsconfig.lottery-worker.json --noEmit` at synced `main` commit `391e82d4411adf7ead76ec64997c1ab41f48f3df`; it returned no diagnostics and is recorded as **PASS**. These are operator-supplied local verification results, not independent execution in this review environment. See [P5_DO_3c_32_QUIESCENCE_COORDINATOR_CORE_IMPLEMENTATION.md](./P5_DO_3c_32_QUIESCENCE_COORDINATOR_CORE_IMPLEMENTATION.md) for details. Existing adapters are not yet integrated; the diagnostic still uses its prior boolean attestation. This is not an operational freeze or production enablement; production remains **BLOCKED**.

## P5.DO.3c.33 — signed stale-owner reconciliation

`LotteryEvidenceCaptureQuiescenceCoordinator.ts` now supports an explicitly initiated owner-reconciliation case after a freeze has stopped admission and drain remains pending. A stale lease can be removed only after a trusted Ed25519 authority signs an attestation bound to the exact freeze, lease identity, owner host/PID/instance, participant manifest and evidence digest. The coordinator writes an append-only SQLite receipt, including the SHA-256 fingerprint of the trusted public key, and deletes only the matching lease row in the same transaction. No authority is trusted by default, and this does not infer process death from TTL or PID absence. The mode remains `RECOVERY_REQUIRED` after reconciliation; no API reopens admission. See [P5_DO_3c_33_STALE_OWNER_RECONCILIATION_AND_EVIDENCE_LEDGER.md](./P5_DO_3c_33_STALE_OWNER_RECONCILIATION_AND_EVIDENCE_LEDGER.md). The coordinator test file currently contains **17 synthetic test cases**. Machine 2 synced to `49fbe9877133e6af44014683292bdb72b8d6a28f` and reported the corrected-fixture retest: **17/17 coordinator tests** and **37/37 feature files (337/337 tests)** passed with Vitest 4.1.10. The earlier sole failure was the synthetic stale-lease timestamp later than its freeze; commit `df4e438f912fad32a524b8877e2b9d897c4918e8` corrected only that fixture, without weakening the coordinator guard. These are operator-supplied results. Machine 2 subsequently synced to `e93412366089f8c1f8f1c8c4c3249a109a683376` and ran the post-fix TypeScript command; it returned to the PowerShell prompt with no diagnostics and is recorded as **PASS**. External authority provisioning, process-incarnation proof, stale freeze-owner takeover and adapter integration remain open. Production remains **BLOCKED**.

## P5.DO.3c.34 — stale freeze-owner takeover design

See [P5_DO_3c_34_STALE_FREEZE_OWNER_TAKEOVER_DESIGN.md](./P5_DO_3c_34_STALE_FREEZE_OWNER_TAKEOVER_DESIGN.md) for the fail-closed protocol to transfer responsibility when the process owning a persisted `FREEZING` or `FROZEN` state has terminated. The design requires an independently signed Ed25519 attestation bound to the exact coordinator database, freeze, old owner, new owner and one-time challenge; takeover preserves the freeze epoch and every operation lease and transitions only to `RECOVERY_REQUIRED`. It also identifies the schema-v2 migration problem that must be solved without discarding stuck states or lease rows. **Design only:** no takeover API, schema migration, real supervisor authority or operational recovery transition is implemented. Production remains **BLOCKED**.

## P5.DO.3c.35 — quiescence schema v3 preservation migration

The coordinator now has an additive schema-v3 migration foundation for the .34 takeover design. It creates a stable coordinator database UUID, a pending/consumed takeover-challenge ledger, a takeover receipt ledger with append-only UPDATE/DELETE triggers, and a separate takeover-generation counter. The participant-manifest digest intentionally remains the exact schema-v2 digest so existing leases and .33 attestations remain compatible.

The v2-to-v3 migration accepts OPEN, FREEZING, FROZEN and RECOVERY_REQUIRED states, including active leases. It requires SQLite integrity_check=ok, the exact v2 participant manifest, and complete owner/freeze identity for active FREEZING/FROZEN states. It changes only schema_version on the existing state row and preserves state fields, every operation lease and every .33 reconciliation receipt in the same transaction. The v1 migration remains restricted to OPEN with zero leases.

The coordinator test suite now exercises all four v2 modes with two leases and a prior .33 receipt, row-for-row preservation, stable UUID across reopen, the takeover receipt append-only triggers and fail-closed manifest mismatch. These are synthetic tests. The takeover tables are inert: no challenge or receipt API, supervisor attestation, owner transfer or recovery-to-OPEN behavior is implemented. See [P5_DO_3c_35_QUIESCENCE_SCHEMA_V3_PRESERVATION_MIGRATION.md](./P5_DO_3c_35_QUIESCENCE_SCHEMA_V3_PRESERVATION_MIGRATION.md). Machine 2 verification is pending. Production remains **BLOCKED**.

Machine 2 verification for `.35` is now recorded: Vitest 4.1.10, focused coordinator suite 23/23, full feature suite 37 files / 343 tests, and TypeScript `tsconfig.lottery-worker.json` with no diagnostics. These are operator-supplied local results; see the `.35` milestone record. Freeze-owner takeover remains inactive and production remains **BLOCKED**.

## P5.DO.3c.36 — Windows supervisor process-fencing design

See [P5_DO_3c_36_WINDOWS_SUPERVISOR_FENCING_DESIGN.md](./P5_DO_3c_36_WINDOWS_SUPERVISOR_FENCING_DESIGN.md) for the design-only Windows process-incarnation, supervisor-owned Job Object containment, writer-admission closure, process/delegated-writer fencing, signed evidence contract and required Windows integration tests. No supervisor runtime, takeover API, service installation, or production activation is implemented. Production remains **BLOCKED**.

## P5.DO.3c.36-B — Source-Level Writer & Process Ownership Reconciliation

Design/source audit only. Reconciles the current writer and process-ownership inventory with the existing .31b adapter integration design and .36 Windows supervisor boundary. It does not integrate adapters/runtime, install a service, configure Job Objects, or authorize production activation. See [P5_DO_3c_36B_SOURCE_LEVEL_WRITER_PROCESS_OWNERSHIP_RECONCILIATION.md](./P5_DO_3c_36B_SOURCE_LEVEL_WRITER_PROCESS_OWNERSHIP_RECONCILIATION.md). Production remains **BLOCKED**.

## P5.DO.3c.37 — Coordinator-First Adapter Integration Plan

Implementation plan only. Defines dependency-ordered coordinator integration for adapters, constructors, complete logical operations and diagnostic freeze capability, building on .31b/.32 and the .36-B source reconciliation. No runtime changes or production activation are authorized. See [P5_DO_3c_37_COORDINATOR_FIRST_ADAPTER_INTEGRATION_PLAN.md](./P5_DO_3c_37_COORDINATOR_FIRST_ADAPTER_INTEGRATION_PLAN.md). Production remains **BLOCKED**.

## P5.DO.3c.37.0 — Source Callsite Inventory Audit

Source-level inventory for coordinator integration, recorded against the .37 planning baseline. Confirms existing writer/constructor integration gaps and identifies unresolved XOSOMB adapter direct-entry and concrete archive-restore mapping questions. **Audit recorded; inventory not closed.** No runtime changes or tests are claimed. See [P5_DO_3c_37_0_SOURCE_CALLSITE_INVENTORY_AUDIT.md](./P5_DO_3c_37_0_SOURCE_CALLSITE_INVENTORY_AUDIT.md). Production remains **BLOCKED**.

## P5.DO.3c.37.0-A — XOSOMB Nested-Only Adapter Contract Decision

Approved decision: XosombCaptureExecutionAdapter.execute() is nested-only under the XOSOMB Worker operation. Direct invocation must fail before transport or storage; immutable publication remains a nested object.publish participant reusing the parent lease. Enforcement and tests are pending; .37.0 remains open. See [P5_DO_3c_37_0A_XOSOMB_NESTED_ONLY_ADAPTER_CONTRACT_DECISION.md](./P5_DO_3c_37_0A_XOSOMB_NESTED_ONLY_ADAPTER_CONTRACT_DECISION.md). Production remains **BLOCKED**.

## P5.DO.3c.37.0-B — Archive Restore Mapping & Feature Source Sweep

The concrete `archive.restore` adapter is `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.restoreCanonicalEntries()`, invoked by the cross-store SQLite recovery restore helper. The source sweep also records exported archive append/restore helpers that need explicit operation scopes, including the synthetic recovery drill. The inventory is broader but remains partial: source-to-manifest closure and direct-helper invocation policy are still open. See [P5_DO_3c_37_0B_ARCHIVE_RESTORE_MAPPING_AND_FEATURE_SWEEP.md](./P5_DO_3c_37_0B_ARCHIVE_RESTORE_MAPPING_AND_FEATURE_SWEEP.md). No runtime changes or tests are claimed. Production remains **BLOCKED**.

## P5.DO.3c.37.0-C — Recovery Drill Operation Scope Decision

Approved policy: `runLotteryEvidenceCaptureRecoveryDrill()` is a protected `recovery.restore` operation. The entire destination replay, `archive.restore` scope, nested `archive.append` writes, exact-byte read-back and final chain verification must share one operation lease; direct invocation without coordinator admission must fail before destination writes. No runtime changes or tests are claimed. See [P5_DO_3c_37_0C_RECOVERY_DRILL_OPERATION_SCOPE_DECISION.md](./P5_DO_3c_37_0C_RECOVERY_DRILL_OPERATION_SCOPE_DECISION.md). Production remains **BLOCKED**.

## P5.DO.3c.37.0-D — Source-to-Manifest Coverage & Policy Reconciliation

Recorded source-to-manifest mapping for all 29 participant IDs and eight operation policies, including constructor/bootstrap paths, exported multi-step helpers, nested writer ownership, XOSOMB adapter boundary, archive restore/drill handling, and repository production-composition findings. It also records the unresolved `archive.append` nested-policy conflict for `recovery.restore` and `recovery.orchestrator`; no runtime or manifest change is made. .37.0 remains open. See [P5_DO_3c_37_0D_SOURCE_TO_MANIFEST_COVERAGE_AND_POLICY_RECONCILIATION.md](./P5_DO_3c_37_0D_SOURCE_TO_MANIFEST_COVERAGE_AND_POLICY_RECONCILIATION.md). Production remains **BLOCKED**.

## P5.DO.3c.37.0-E — Manifest Policy Compatibility Migration Design

Proposed compatibility design for the approved nested `archive.append` restore path. Recommends adding the existing participant to both recovery operation policies and moving to manifest schema v3, with frozen v1/v2 historical digests and a separate preservation-safe manifest migration requiring OPEN mode and zero leases. No runtime, manifest or database changes are authorized by this proposal; it requires explicit approval. See [P5_DO_3c_37_0E_MANIFEST_POLICY_COMPATIBILITY_MIGRATION_DESIGN.md](./P5_DO_3c_37_0E_MANIFEST_POLICY_COMPATIBILITY_MIGRATION_DESIGN.md). Production remains **BLOCKED**.

## P5.DO.3c.37.0-E-A — Option A Approval Record

Recorded explicit approval of the manifest-policy compatibility Option A as a design direction only. Implementation remains gated on .37.0 closure and a separately approved implementation slice. No runtime, manifest, coordinator database or evidence-store changes. See [P5_DO_3c_37_0E_A_OPTION_A_APPROVAL_RECORD.md](./P5_DO_3c_37_0E_A_OPTION_A_APPROVAL_RECORD.md). Production remains **BLOCKED**.

## P5.DO.3c.37.0-F — Direct-Entry & Bootstrap Policy Closure

Records the approved direct-entry, nested-only, direct-mutator and synchronous bootstrap policies for the source audit. It reconciles the recovery archive append path with approved manifest-v3 Option A without changing runtime or the manifest. .37.0 remains open pending exact source-tree and machine-checkable coverage validation. See [P5_DO_3c_37_0F_DIRECT_ENTRY_AND_BOOTSTRAP_POLICY_CLOSURE.md](./P5_DO_3c_37_0F_DIRECT_ENTRY_AND_BOOTSTRAP_POLICY_CLOSURE.md). Production remains **BLOCKED**.

## P5.DO.3c.37.0-G — Exact-SHA Source Coverage Verification

**CLOSED — source/API inventory milestone only.** Exact-SHA review covered all 36 production sources, 38 test modules, 3 fixtures and 43 Markdown documents; all 29 participant IDs and eight operation kinds were mapped. The CI gate is satisfied by MysticOS CI #3961 and Reality Proof CI #182, both SUCCESS on `2c5c352290ebb40458d3380096c267189c310d26`. Compare confirms none of the audited production source perimeter changed after the reviewed source SHA `37b88052739d045ff388f5bb0bf3093dd0d13c83`.

This closes source/API inventory only. Runtime adapter integration, manifest-v3 migration, diagnostic capability cutover and OS-level writer fencing remain unimplemented. Production remains **BLOCKED**.

## Next implementation slice — P5.DO.3c.37.1

This sequencing note predates .37.0-E-B. The participant-manifest v2→v3 compatibility migration is now implemented and recorded below. The canonical coordinator bootstrap/dependency contract remains a separate integration concern; this note does not authorize protected adapter constructor/mutator changes, coordinator storage-schema changes, production composition, routes, schedulers or live capture.

## P5.DO.3c.37.3 — Worker runtime capture operation boundary

The opt-in `LotteryEvidenceCaptureWorkerRuntime` now requires the canonical quiescence dependency used by the generated Worker. Its runtime factory receives that dependency and rejects a mixed coordinator graph before constructing a Worker. Each runtime capture acquires one `lottery-worker.runtime-capture` operation lease and `capture.worker.runtime` participant before generation admission; the nested `lottery-worker.capture` / `capture.worker.direct` scope reuses that exact lease. This keeps FREEZING admission ahead of generation pinning and all Worker effects, and holds the lease until the generation lease is released after Worker settlement.

Synthetic regressions cover nested lease identity and FREEZING rejection before Worker invocation. Machine-local Prettier, ESLint and targeted Vitest verification are pending; source commits alone are not runtime acceptance. This remains opt-in: no production composition, route, scheduler, service, live capture or activation is enabled. Production remains **BLOCKED**.

## P5.DO.3c.37.4 — XOSOMB execution operation boundary

The XOSOMB execution path now uses the canonical quiescence dependency. `XosombCaptureExecutionWorker.execute()` owns one top-level `xosomb.capture` operation and `capture.xosomb.direct` participant across attempt lookup/reservation, adapter execution, audit delivery and final settlement. The adapter requires the same canonical dependency, rejects standalone or wrong-operation invocation before transport, and wraps immutable publication in nested `object.publish`, reusing the exact parent lease.

Synthetic tests now cover FREEZING rejection before attempt-ledger access, standalone adapter rejection before transport/storage, nested publication lease identity, the real local TLS integration under a coordinated parent scope, and the existing child-process attempt recovery fixture. No participant ID, manifest policy, coordinator schema, evidence-store schema, authorization policy or production composition was changed.

Machine-local Prettier, ESLint, TypeScript and targeted Vitest verification are pending. Source commits do not constitute runtime acceptance. XOSOMB remains synthetic/opt-in; no live capture, route, scheduler or production activation is enabled. Production remains **BLOCKED**.

## P5.DO.3c.37.0-E-B — Participant Manifest v2→v3 Migration

**IMPLEMENTED — local acceptance gates PASS; production remains BLOCKED.** The approved Option A compatibility migration advances the participant-manifest schema from v2 to v3 while retaining coordinator SQLite storage schema v3. The existing `archive.append` participant is now included in both `recovery.restore` and `recovery.orchestrator`; the participant inventory remains 29 IDs and eight operation policies.

The explicit `migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3()` API requires an existing coordinator database in OPEN mode with zero active leases. It writes an immutable migration receipt and changes only the participant-manifest digest in the guarded transaction. Coordinator construction does not run this migration automatically. No real coordinator database was migrated during implementation verification.

Operator-supplied local verification on Windows PowerShell with Vitest 4.1.10:
- Targeted coordinator + manifest migration tests: **43/43 passed**.
- Archive-provider nested-lease regression: **19/19 passed**.
- Full evidence-capture feature suite: **40 files / 425 tests passed**.
- `tsc -p tsconfig.lottery-worker.json --noEmit`: **PASS**, no diagnostics.
- Prettier `--check --end-of-line auto` on the five quiescence source/test files: **PASS**.
- Targeted ESLint on the six participant/coordinator/migration/archive-provider source and test files: **PASS** (exit code 0; PowerShell reached the final status block).

The initial full-suite run exposed one stale archive-provider expectation; the test was corrected to require the `archive.append` participant under `recovery.restore`. The isolated regression and complete feature suite then passed. Exact implementation source SHA: `2c479eb60bf5dea1527bf90fade565ad8a1e8f90`. The implementation comparison from baseline `4c6e29fb7927e0f2d2d5f823415778202682f079` covered the approved participant/coordinator/migration files, their synthetic tests, the required archive-provider policy assertion, and the implementation plan.

See [P5_DO_3c_37_0E_B_MANIFEST_V2_TO_V3_MIGRATION_IMPLEMENTATION_PLAN.md](./P5_DO_3c_37_0E_B_MANIFEST_V2_TO_V3_MIGRATION_IMPLEMENTATION_PLAN.md) and [P5_DO_3c_37_0E_B_MANIFEST_V2_TO_V3_MIGRATION_IMPLEMENTATION_RECORD.md](./P5_DO_3c_37_0E_B_MANIFEST_V2_TO_V3_MIGRATION_IMPLEMENTATION_RECORD.md) for the contract and exact evidence. At the reported final local status, five Prettier-formatted files remained modified but uncommitted; the local branch HEAD matched origin at the implementation SHA. Production activation, live capture and deployment remain **BLOCKED**.

## P5.DO.3c.37.5 — SQLite Recovery Restore & Drill operation boundary

**IMPLEMENTED — targeted local acceptance evidence recorded; production remains BLOCKED.** The direct SQLite recovery restore helper now requires the canonical quiescence dependency and holds preflight, audit restore, archive restore, exact-byte read-back and signed-anchor verification inside one `recovery.restore` lease. The synthetic recovery drill uses the same lease for the complete archive replay, nested `archive.append` writes, exact-byte read-back and final chain verification. The recovery orchestrator passes its canonical dependency into restore and preserves the explicit `restore-abandoned` outcome when the nested coordinator errors match the reported result.

Operator-supplied Machine 2 verification:
- Focused recovery cluster: **3 files / 34 tests passed**.
- Prettier: **5 files PASS**.
- Targeted ESLint: **PASS**.
- `tsc -p tsconfig.lottery-worker.json --noEmit`: **PASS** after replacing a non-erasable constructor parameter property with an explicit class field.

The five Recovery files were synchronized from the operator's formatted ZIP and their Git blob SHAs were verified against `main`. The test result predates formatting/type-syntax synchronization; no recovery behavior changed in that synchronization. See [P5_DO_3c_37_5_SQLITE_RECOVERY_RESTORE_AND_DRILL_OPERATION_BOUNDARY_IMPLEMENTATION_RECORD.md](./P5_DO_3c_37_5_SQLITE_RECOVERY_RESTORE_AND_DRILL_OPERATION_BOUNDARY_IMPLEMENTATION_RECORD.md) for exact source blob SHAs, test scope and evidence qualifications.

## P5.DO.3c.37.6 — Read-only diagnostic freeze-capability cutover

**IMPLEMENTED — targeted local acceptance evidence PASS; production remains BLOCKED.** The read-only recovery diagnostic no longer accepts a caller-supplied `captureAdmissionFrozen` boolean. Its input requires the canonical coordinator dependency and the opaque freeze capability returned only after `beginFreeze()` plus a successful `waitForDrain()`. The diagnostic validates dependency provenance and capability against the coordinator's in-memory capability registry and durable FROZEN state, including exact freeze ID, epoch, owner, participant-manifest digest and zero active leases, before creating any temporary copy. It validates the same capability again after source-copy and cryptographic verification; invalidation forces `recovery-required`. Synthetic tests acquire actual coordinator freezes for positive cases and reject a forged capability before touching source paths.

Operator-supplied Machine 2 local verification:
- Targeted diagnostic Vitest suite: **7/7 PASS**.
- Prettier write followed by targeted `--check`: **PASS**.
- Targeted ESLint: **PASS**.
- TypeScript project check: **PASS**.

The implementation gates were completed on `e1362ef5f2661408404ede24248229dd71a5e0e8`. The subsequent source formatting commit `c7bfc827f451aa423f0e25dd90d9aadcb1b18d6e` introduced no logic changes and was pushed to `origin/main`. Exact source/test blob SHAs, commit metadata, verification scope and qualifications are recorded in [P5_DO_3c_37_6_READ_ONLY_DIAGNOSTIC_FREEZE_CAPABILITY_CUTOVER_IMPLEMENTATION_RECORD.md](./P5_DO_3c_37_6_READ_ONLY_DIAGNOSTIC_FREEZE_CAPABILITY_CUTOVER_IMPLEMENTATION_RECORD.md).

A coordinator freeze remains an explicit operational action and must be held for the full diagnostic; this change does not itself freeze external/uncoordinated writers or provide OS-level fencing. No real coordinator/evidence database was migrated or modified; no production composition, endpoint, scheduler, live capture or activation was enabled. Production remains **BLOCKED**.


## P1-A2 — Node production composition and supervisor protocol

The minimum headless production composition now exists in source:

- \`LotteryEvidenceCaptureProductionHost.ts\` opens one canonical coordinator, one SQLite attempt ledger and one append-only audit sink, then constructs both the Lottery Evidence Capture Worker and XOSOMB Worker. Object writes use \`WindowsObjectPublicationPipeClient.ts\` to reach the Supervisor-side publisher over the dedicated worker-only named pipe; the production host has no filesystem-write fallback.
- \`LotteryEvidenceCaptureSupervisorEntryPoint.ts\` exposes the fixed \`--config <absolute-path>\` Node entrypoint and JSON-lines v1 protocol exclusively over the authenticated WorkerCommand named pipe. Only \`health\`, \`lottery.capture\` and \`xosomb.capture\` are accepted; unknown fields/commands and malformed frames fail closed. Production startup requires both \`MYSTICOS_WORKER_COMMAND_PIPE\` and \`MYSTICOS_OBJECT_PUBLICATION_PIPE\`; it never falls back to inherited stdin/stdout.
- \`lottery-capture-worker.vite.config.mjs\` plus \`npm run build:lottery-capture-worker\` produce the Node 24 ESM bundle at \`dist/lottery-capture-worker/worker.mjs\`.
- The production host intentionally does not enable the pointer-based WorkerRuntime, checkpoint signing or independent recovery anchor without their verified recovery/trust material and separately provisioned keys/providers.

See [P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md](./P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md) for the exact config/protocol and native broker contract.

**Broker status:** The native publisher, dedicated worker-SID publication-pipe server, Node publication client, Worker command-pipe server, Supervisor control-pipe security primitive and bounded JSONL protocol/relay are source-implemented. M1 evidence already PASS: control-pipe descriptor smoke and protocol validator smoke (the latter covers request shapes/rejections, ready validation, response correlation, JSONL bounds and session limits). These are descriptor/synthetic validator checks, not a live pipe relay or service-token handshake.

The latest source now pins readiness through signed deployment-manifest schema v2: coordinator storage schema 3, participant-manifest schema 3 and digest `c3713bb5a5f3d2c0d4d0f1c7c81ae1252b2c8768cb2f39ac44607f582e466fbb`. The Ed25519 attestation type/domain is also versioned v2. The native relay accepts the verified `WindowsDeploymentManifest` as its readiness expectation source rather than caller-supplied digest fields. This source update has not yet been built or smoke-tested on M1, and no Trust directory, deployment manifest, attestation or keyring has been provisioned.

The Node production entrypoint now requires WorkerCommand outside explicit test-stream injection. It never uses inherited stdin/stdout as protocol transport; on a pre-connect failure it returns exit code 1 without emitting a fallback JSONL frame. The native Worker launch leaves `STARTF_USESTDHANDLES` unset and all standard-handle values zero. This source update and the added regression test still require targeted M1 verification.

M1 Worker provisioning and its bounded filesystem boundary are verified: `MysticLotteryWorker` SID `S-1-5-21-3186558592-541748550-4220945294-1008`; batch logon assigned; interactive/RDP logon denied; no `SeServiceLogonRight`; Worker Modify on `Data\\audit`, `Data\\control`, `Data\\state`; Worker Read & Execute on `Data\\objects`; no Worker ACE on Data Root. Real batch-token effective-access checks passed for the tested create/write/rename/delete, objects listing, and Data Root denials. No existing object-file read was tested. The LSA secret, Trust artifacts, `objects\\sha256` and 256 shards remain absent. Supervisor effective access has not been tested under an actual service token, and the Supervisor has no shard Create Files grant.

ServiceMain still does not create/use the control pipe, launch Node, connect the WorkerCommand server, start the publication accept loop, invoke the relay with the verified manifest, validate a live ready frame, or perform graceful drain. The service remains uninstalled/unstarted on M1. Do not start any pipe or service until Trust, object-tree provisioning/DACLs, actual Supervisor access tests and broker lifecycle integration are complete. P1-A2 remains OPEN / NOT PASS; production remains BLOCKED.


## P1-A2 — Worker credential DPAPI migration — M1 — 2026-12-27

**Credential migration and Supervisor service-context read probe: PASS. P1-A2 production acceptance: OPEN / BLOCKED.**

The production credential provider now reads `C:\\ProgramData\\MysticOS\\Supervisor\\worker-credential.dpapi` via `WindowsWorkerCredentialStore.ReadPasswordBytes()`. The credential was migrated from the existing LSA Secret using DPAPI LocalMachine. The original LSA Secret remains present and unchanged.

The migration command `--windows-worker-credential-migrate-lsa-to-dpapi` requires elevated local Administrator context. It reads the existing LSA Secret, encrypts the password with `CRYPTPROTECT_LOCAL_MACHINE | CRYPTPROTECT_UI_FORBIDDEN`, writes a ciphertext-only file under a dedicated protected DACL, then unprotects and constant-time compares the bytes. No plaintext is logged. The production provider preserves `LogonUserW(LOGON32_LOGON_BATCH)` and the existing Worker-token policy checks.

The credential file DACL is protected and contains exactly three explicit Allow ACEs: SYSTEM FullControl, BUILTIN\\Administrators FullControl and `NT SERVICE\\MysticOSSupervisor` Read (+ Synchronize). No Worker/Users ACE is accepted. Parent directory ACL on M1 was separately read back as protected, owner Administrators, SYSTEM/Admin/Supervisor FullControl, with no Worker/Users ACE.

Operator-supplied M1 evidence:
- Release build: **PASS**, 0 warnings / 0 errors.
- LSA source read: **PASS**.
- DPAPI LocalMachine protect: **PASS**.
- Credential-file ACL verification: **PASS**.
- DPAPI round-trip equality: **PASS**.
- Original LSA Secret preserved: **True**.
- Supervisor service-context file read, DPAPI unprotect and payload validation: **PASS**.
- Plaintext value logged: **False**.
- Service final state: **Stopped**.

The one-shot credential read diagnostic stops the service before it reaches Running. Therefore `Start-Service` may return `ServiceCommandException` even though the diagnostic log records PASS and service returns to Stopped. This is the intentional diagnostic branch, not a normal production startup acceptance.

**Not yet verified:** `LogonUserW(LOGON32_LOGON_BATCH)` with the migrated credential under the actual Supervisor token; `AcquireRestrictedPrimaryToken()` end-to-end; Node Worker launch; Worker READY/control/publication relay; graceful STOP; or any capture command. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.

Do not reset the Worker password, change Worker account/group/user-right policy, change credential or parent ACLs, or remove the retained LSA Secret. Do not launch Node or capture until a separate token-only validation and subsequent service lifecycle acceptance have been authorized.

See [P1_A2_WORKER_CREDENTIAL_DPAPI_MIGRATION_RECORD.md](./P1_A2_WORKER_CREDENTIAL_DPAPI_MIGRATION_RECORD.md) for the complete evidence, implementation details, source blob SHAs and resume instructions.

<!-- P1-A2-M1-TOKEN-DIAGNOSTIC-2026-12-27 -->
## P1-A2 M1 token acquisition status — 2026-12-27

- Release build and synthetic token-policy smoke: PASS.
- Actual Supervisor-context token-only acquisition: FAIL — fail-closed on enabled SID S-1-2-1 (Console Logon).
- Diagnostic captured TokenUser, primary group RID 513, SessionId 0, AuthenticationId 0x000000000234959E, and all 12 TokenGroups SID/Attributes.
- Event 4624 correlation confirms Batch logon (Type 4) and matches the token AuthenticationId. Five Worker logon events in the 7-day audit were all Type 4.
- M1 is WORKGROUP / not domain joined, yet the token contains enabled S-1-5-15 (This Organization), which remains unexplained. Enabled Local (S-1-2-0), Console Logon (S-1-2-1) and NTLM Authentication (S-1-5-64-10) require explicit classification.
- No allowlist expansion, account/credential/ACL/user-right change, Worker process, Node launch or capture occurred. Service is Stopped.

Next: investigate special SID provenance and define a least-privilege token policy without silently accepting unknown enabled groups. P1-A2 remains OPEN — NOT PASS — PRODUCTION BLOCKED.
<!-- P1-A2-M1-TOKEN-POLICY-CLASSIFICATION-2026-12-28 -->
## P1-A2 — M1 Worker token policy classification — 2026-12-28

This checkpoint supersedes the pending special-SID policy investigation in the 2026-12-27 token diagnostic note above. It does not establish real token acquisition or production acceptance.

The direct main source change is commit 1bbd1af0abc3741478299dc1f5446e3cccff3b59 (WindowsWorkerTokenProvider.cs blob 061bcdff8ea2340dfd4826939486880fd2bb6f0b). VerifyWorkerGroupPolicy now classifies separately:

- The existing five authorization groups; their allowlist is unchanged.
- The expected local primary group (account-domain SID + RID 513).
- The four context SIDs observed in M1's actual Worker batch token: S-1-2-0, S-1-2-1, S-1-5-15 and S-1-5-64-10.
- Exactly one S-1-5-5-* logon SID with 0xC0000007 attributes.
- Exactly one Medium integrity SID S-1-16-8192 with 0x00000060 attributes, also checked through TokenIntegrityLevel.

The primary, authorization and context group entries must have the observed 0x00000007 attributes. Missing/extra/duplicate SIDs and unexpected attributes remain fail-closed. Restricted SIDs remain exactly Worker SID + BUILTIN\Users; the privilege allowlist is unchanged.

Operator-supplied M1 verification: WORKER_TOKEN_SOURCE_SYNC=PASS; Release build succeeded with 0 warnings / 0 errors; authorization groups, context groups, logon SID, integrity group, exact restricting SID set, privilege allowlist and Medium integrity synthetic smoke all PASS. Supervisor was Stopped afterward.

A separate read-only ACL audit covered 278 objects across Data, Supervisor, Trust, Config and ReleaseSigning: zero ACEs for the four context SIDs and zero read errors. This scoped DACL result is not a global access-check proof. The S-1-5-15 provenance remains unexplained on the WORKGROUP / not joined host; exact classification does not prove the SID is absent from other security descriptors.

Not yet verified: a newly acquired real Worker token passing the updated validator, restricted-token creation after that acquisition, Worker process launch, Node READY, live pipe relay, graceful STOP or capture. The previous real token-only attempt failed closed before this code change and must not be re-labelled PASS. No production launch has occurred. P1-A2 remains OPEN — NOT PASS — PRODUCTION BLOCKED. Obtain fresh approval for a real token-only diagnostic before starting the Supervisor for that bounded test.
<!-- P1-A2-M1-REAL-WORKER-TOKEN-ONLY-PASS-2026-12-28 -->
## P1-A2 — M1 real Worker token-only acquisition — PASS — 2026-12-28

This is the latest runtime result and supersedes the prior failed real token-only attempt recorded above. The failure remains historical; it is not the current result.

Tested source: main commit 1bbd1af0abc3741478299dc1f5446e3cccff3b59; WindowsWorkerTokenProvider.cs blob 061bcdff8ea2340dfd4826939486880fd2bb6f0b.

Operator-supplied runtime evidence:

- Worker primary group SID: S-1-5-21-3186558592-541748550-4220945294-513.
- Token SessionId: 0; AuthenticationId: 0x00000000006B7959.
- TokenGroups: 12 entries; includes the five unchanged authorization groups, four separately classified context SIDs, one Logon SID S-1-5-5-0-7043416 (0xC0000007), and Medium integrity S-1-16-8192 (0x00000060).
- DPAPI credential read and LOGON32_LOGON_BATCH: PASS.
- Worker group policy and exact restricted SID policy: PASS.
- Privilege and integrity policy: PASS.
- Token handle closed: PASS.
- WORKER_TOKEN_ONLY_PROBE=PASS and REAL_WORKER_TOKEN_ONLY_PROBE=PASS.
- Supervisor final state: Stopped.

This real probe exercised credential-to-restricted-primary-token acquisition and validation using the updated source. It did not create a Worker process. No Node process, command/publication/control pipe, READY relay, graceful STOP or capture was run. No authorization allowlist/restricting SID expansion, account, group, user-right, credential, ACL or service configuration change occurred.

S-1-5-15 remains unexplained in provenance on the WORKGROUP / not-joined M1 device; its exact observed SID and attributes are separately classified and constrained, not added to the authorization allowlist.

**Gate disposition:** real Worker token acquisition/validation is PASS. Worker launch, broker lifecycle and production capture remain unverified; P1-A2 remains OPEN — NOT FULL PRODUCTION ACCEPTANCE — PRODUCTION BLOCKED. Obtain separate approval before Worker process launch or any capture.

<!-- P1-A2-M1-NODE-USER32-WINDOW-STATION-2026-12-29 -->
## P1-A2 — M1 Node USER32 / Window Station diagnostic — 2026-12-29

**Status: ROOT-CAUSE INVESTIGATION IN PROGRESS — P1-A2 OPEN / NOT PASS / PRODUCTION BLOCKED.**

Node under the raw Worker Batch token exits with `0xC0000142`; CDB Loader Snaps identifies `USER32.dll` process-attach initialization as the failing stage. Read-only audits identify the Worker Window Station as `Service-0x0-155e950$` and thread Desktop as `Default`. Their DACLs grant the observed rights to `NT SERVICE\\MysticOSSupervisor` and `BUILTIN\\Administrators`; neither DACL contains the Worker SID. AccessCheck using the Worker Batch token denied the tested Window Station and Desktop rights.

GitHub `main` `WindowsJobSession.cs` constructs `STARTUPINFO` with `Desktop = null` and passes it to both process-creation paths. This is consistent with inherited Window Station/Desktop association, but the evidence does **not** yet prove that a particular denied right caused USER32 initialization to fail. The exact failing USER32 operation and the access-bearing handles/association inside Node remain unidentified.

No ACL, account, group, privilege, token policy, credential or service configuration was changed. No Worker production process or capture was launched. Do not grant Worker access or modify either DACL based only on the current AccessCheck results.

See [P1_A2_M1_NODE_USER32_WINDOW_STATION_DIAGNOSTIC_2026-12-29.md](./P1_A2_M1_NODE_USER32_WINDOW_STATION_DIAGNOSTIC_2026-12-29.md) for the full evidence, source baseline, limitations and bounded next investigation.
