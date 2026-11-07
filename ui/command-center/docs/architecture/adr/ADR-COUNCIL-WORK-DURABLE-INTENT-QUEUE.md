# ADR: Durable Council Work Intent Queue and Lease Fencing

- Status: In progress — integration review pending
- Scope: Council durable intent queue, checkpoint fencing, continuation-attempt metadata, and the bounded Reality Inspection HTTP idempotency integration
- Implementation baseline: PR-A integration review
- Related audit items: CW-03 (durable queue), CW-04 (crash recovery), CW-06 (concurrency)

## 1. Context

Council autonomous work must survive browser reloads and process termination without silently losing pending intent. Multiple tabs or workers may compete to process the same intent. A worker whose lease has expired must not overwrite checkpoint state after another worker has reclaimed that intent.

The production `CouncilWorkIntentQueue` has historically used in-memory intent storage. An in-memory pending-ID set only suppresses duplicates while an intent remains pending. An in-memory continuity store cannot preserve an arbitrary backlog of independent intents across a page or process restart. A browser checkpoint store that persists one active checkpoint is not a durable queue.

The browser-facing command-center runtime requires browser-compatible persistence. A Node-only SQLite adapter is not an appropriate default for the browser queue. `localStorage` read/modify/write sequences are not an acceptable cross-tab claim lock.

The existing activation single-flight guard protects callers sharing one activation instance. It does not establish cross-tab or cross-process ownership.

The integration also carries two adjacent mechanisms:
- A privacy-minimized continuation operation-attempt ledger.
- A separately persisted idempotency boundary for Reality Inspection HTTP requests.

Neither adjacent mechanism changes the queue's at-least-once delivery contract.

## 2. Decision

### 2.1 Durable intent persistence

Use browser-native IndexedDB as the production persistence boundary for Council Work intents. IndexedDB read/write transactions are authoritative for queue state transitions. In-memory state may be used for notifications or optimization, but must never be treated as the source of truth.

Production activation must fail closed when required durable storage is unavailable. It must not silently substitute an in-memory queue in production.

IndexedDB open/upgrade failures, quota errors, transaction aborts, and unavailable browser storage must surface as operational failures. A failed persistence operation must not report an in-memory success.

### 2.2 Persisted record and privacy boundary

Persist only explicitly allowlisted intent metadata needed to reconstruct a work request. The baseline record contract includes:

- `intentId`: stable unique intent identity.
- `requester`.
- `objective`.
- `question`.
- `checkpoint`.
- Optional `resource`.
- Optional `resumeRootWorkId`.
- `status`: `PENDING` or `CLAIMED`.
- `createdAt` and `updatedAt`.
- Optional lease metadata such as `leaseOwner`, `leaseExpiresAt`, and `attempt`.
- Claim identity and fencing-generation metadata required by the implemented lease-fencing contract.

The exact persisted schema must be versioned and validated. The list above describes the allowlisted contract, not a claim that every field is already present in every implementation revision.

Never persist `SecurityContext` objects, credentials, authentication/session material, raw page content, screenshots, or unfiltered Reality Inspection payloads in queue records.

Validate persisted records when reading them. Malformed or unauthorized fields must fail closed and be surfaced for diagnosis rather than silently accepted or silently discarded.

### 2.3 Atomic queue transitions and fencing

The queue state-transition contract is:

```text
publish:        (absent) -> PENDING
claim:          PENDING -> CLAIMED
reclaim:        expired CLAIMED -> CLAIMED (new owner and lease)
acknowledge:    CLAIMED -> deleted or terminal tombstone
release:        CLAIMED -> PENDING
renew:          CLAIMED -> CLAIMED (same valid owner, extended lease)
```

Claim, renewal, release, and acknowledgement must validate the current claim identity and lease state.

A successful claim establishes ownership using the owner identity, claim token, fencing generation, and lease expiry. Reclaim after expiry advances the fencing generation. A previous owner must not mutate queue state using a stale claim.

Each ownership/state transition must be atomic in the durable store. Claim selection and lease assignment must occur in the same transaction. Eligible pending intents should be selected in FIFO order according to their durable creation/order metadata.

A second tab or independent runtime must not be able to claim the same live lease. A claim token must not authorize a stale or foreign worker to acknowledge, release, or renew a newer claim.

A crashed owner becomes eligible for recovery only after its lease expires. Lease duration, renewal cadence, browser tab suspension, clock changes, and stale owners must be handled conservatively.

### 2.4 Consumer contract and activation

The intent-source contract must expose explicit claim and acknowledgement semantics. The conceptual consumer operations are:

- `claimNext({ ownerId, leaseMs })`: returns an intent and opaque claim identity, or `null`.
- `acknowledge(claim)`: acknowledges only the current valid claim.
- `release(claim)`: returns the intent to `PENDING` only when the claim still owns it.
- `renew(claim, leaseMs)`: extends only the current valid owner's lease.
- `size()`: advisory only; it must not be used as a correctness or ownership check.

The in-memory source may implement the same contract as a test adapter. It is not evidence of durable IndexedDB behavior. Subscriber notifications are hints; after startup or notification, consumers must query the durable source again.

Activation must validate a fresh request-scoped `SecurityContext` before processing a claimed intent. Credentials and security context must never be persisted or restored from queue records.

On a genuinely terminal result (`COMPLETED` or an honestly terminal `BLOCKED`), activation should acknowledge the claim. On transient infrastructure failure, it should release the claim when possible. If the process crashes, lease expiry enables recovery.

Acknowledgement is a separate operation from successful execution. An acknowledgement failure must not be misreported as proof that the work itself failed, nor may an unacknowledged side effect be assumed not to have occurred.

### 2.5 Fenced checkpoint writes

Checkpoint persistence must validate the current claim against durable queue state.

The IndexedDB implementation must perform ownership validation and checkpoint write in one read/write transaction spanning the relevant intent and checkpoint stores. A stale fencing generation must be rejected without persisting the stale checkpoint.

The in-memory fenced checkpoint store is a test adapter. It verifies orchestration and test-boundary behavior only; it is not evidence of IndexedDB transaction atomicity.

`saveFenced()` is the authoritative durable ownership check for checkpoint persistence. The durable check and checkpoint write must remain part of the same transaction.

### 2.6 Execution lease observation and enforcement

The activation layer renews the claim through the intent source at a periodic interval. For the IndexedDB queue, each renewal is a durable read/write operation that validates the claim identity, fencing generation, and unexpired lease before extending the lease.

The current `assertExecutionLease()` callback is synchronous and checks the local `leaseLost` flag. That flag is updated when a renewal attempt returns false or fails. The callback does not query IndexedDB at the instant it is called; it represents the latest observed renewal result rather than a fresh, authoritative ownership read.

Consequently:

- A failed renewal is fail-closed: subsequent execution-boundary assertions throw a lease-lost error.
- A synchronous assertion alone does not prove that the durable lease is still current at that exact instant.
- `saveFenced()` remains the authoritative durable check for checkpoint persistence.
- An external provider operation that has already started cannot necessarily be cancelled after lease loss.
- Provider-specific idempotency is a separate protection and is not supplied by queue fencing.

The synchronous assertion must not be described as an atomic lock around an external side effect or as proof of exactly-once execution.

### 2.7 Production lifecycle and schema management

Genesis production wiring must initialize the durable queue and connect it to Council autonomous activation and work runtime.

Production boot must inject the durable IndexedDB-backed source explicitly. Lifecycle failure must not silently downgrade production queue durability.

The queue database must use a versioned schema and an explicit upgrade path. Database names, object-store names, indexes, and schema-version constants must be defined centrally. Schema upgrades must preserve valid pending work and must fail safely when migration cannot be completed.

Terminal-record/tombstone retention and bounded cleanup must be documented. Cleanup must never remove `PENDING` records or unexpired `CLAIMED` records.

### 2.8 Continuation operation-attempt ledger

The continuation operation ledger is included as a separate, privacy-minimized record of continuation attempts. It derives a stable operation identity from canonical operation inputs and persists only hashed provenance/fingerprint fields plus allowlisted action and attempt metadata.

A repeated operation identity increments the attempt count and reports replay detection. Replay detection is diagnostic: it does not suppress continuation dispatch and does not establish provider-side effect deduplication.

The ledger is not part of the queue's claim/checkpoint transaction. Its persistence must not be described as exactly-once execution or as proof that an external side effect did not already occur.

### 2.9 Reality Inspection HTTP idempotency boundary

The Reality Inspection HTTP/provider idempotency path is included as a separately bounded integration.

When an operation ID is supplied, the HTTP handler requires a configured durable idempotency store and fails closed before capture if the store is unavailable.

The file-backed implementation reserves an operation identity, stores completed artifacts encrypted at rest using AES-256-GCM, returns the stored artifact for a completed replay, and refuses automatic recapture when a prior operation remains in progress or its outcome is unknown.

This mechanism is distinct from the IndexedDB intent queue and continuation-attempt ledger. Its guarantee is limited to the same stable operation ID and the configured single-host file store. It does not provide cross-host coordination, general provider idempotency, or a global exactly-once guarantee.

## 3. Delivery semantics and guarantees

The queue provides durable, lease-based, at-least-once delivery. It does not provide exactly-once execution.

A process may perform an external side effect and terminate before acknowledging the intent. That intent may be delivered again after recovery. Work handlers and continuation boundaries therefore need stable idempotency keys derived from durable intent/work identity, and side effects must either be idempotent or have their own durable deduplication/commit protocol.

The included Reality Inspection HTTP store provides a bounded, provider-specific replay boundary when configured and called with the same stable operation ID. It does not change queue delivery semantics.

The continuation operation ledger records attempts but does not deduplicate effects.

Lease fencing protects queue ownership transitions and fenced checkpoint writes. It does not include unrelated external side effects in the IndexedDB queue/checkpoint transaction.

Do not claim effectively-once or exactly-once behavior until every relevant side-effecting boundary has been independently audited and tested.

## 4. Verification requirements

Review the integration against evidence from the exact integrated commit:

1. Eligible pending intents are selected in FIFO order.
2. Duplicate publish is rejected atomically across independent queue instances.
3. Queue claim races result in a single current owner.
4. Expired leases can be reclaimed; unexpired leases cannot.
5. Stale owners are rejected after a newer fencing generation is established.
6. A valid claim cannot be acknowledged, released, or renewed by a stale/foreign token.
7. Release returns an intent to `PENDING` and preserves its stable identity.
8. A stale checkpoint write is rejected atomically.
9. A current-generation checkpoint can be persisted.
10. Pending intent survives browser process restart using the same persistent browser profile.
11. Persistence failures reject publish/claim/acknowledgement; no in-memory success is reported.
12. Persisted records reject credential/security fields and malformed schemas.
13. Production wiring fails closed when durable storage is unavailable.
14. Activation validates a fresh request-scoped `SecurityContext` and never stores it.
15. Renewal failure is observed and causes subsequent execution-boundary assertions to fail closed.
16. Crash-window tests cover before claim, after claim/before work, during work, after side effect/before acknowledgement, and after acknowledgement.
17. Continuation operation identity, attempt count, replay detection, and allowlisted persistence survive browser process restart.
18. Reality Inspection HTTP idempotency tests cover same-operation replay, in-progress/unknown outcomes, unavailable storage, and encrypted file persistence.
19. Council Work regression tests cover activation, recovery, post-boot consumption, intent bursts, and long-running work.
20. Changed-file lint and production build complete successfully.

An adapter-only test is insufficient to establish production boot wiring or durable-browser behavior. In-memory fenced checkpoint adapters do not replace real IndexedDB transaction and restart verification.

Record test, lint, build, and browser-restart evidence against the exact integrated commit. Evidence from a different commit or worktree must not be represented as evidence for this integration.

## 5. Rollout and operational requirements

1. Confirm the persisted contract, privacy allowlist, and browser persistence constraints.
2. Verify the IndexedDB adapter and deterministic adapter tests.
3. Verify the shared in-memory adapter contract suite.
4. Verify activation claim/acknowledge/release behavior without changing decision-authority semantics.
5. Verify explicit production boot wiring and fail-closed behavior.
6. Verify restart and multi-instance behavior using a real IndexedDB implementation.
7. Verify lease renewal, stale-owner fencing, and checkpoint transaction atomicity.
8. Verify continuation-ledger and Reality Inspection HTTP idempotency boundaries independently.
9. Run focused Vitest files, changed-file lint, command-center production build, and relevant production E2E tests on Machine 2.
10. Review the complete integrated diff and record evidence against the resulting commit before treating the integration as accepted.

## 6. Known limitations

- Delivery is at-least-once, not exactly-once.
- IndexedDB is durable within a browser origin/profile, not a cross-device or cross-browser shared queue.
- Clearing site data, browser profile loss, or storage eviction can still remove the database.
- Browser tabs may be suspended. Lease expiry and renewal policy must account for throttling.
- The synchronous execution-lease assertion reflects the latest observed renewal result; it does not perform a fresh durable ownership read at every assertion.
- A lease may be lost while an external provider operation is already in flight; cancellation depends on provider capabilities.
- External provider side effects are outside the IndexedDB queue/checkpoint transaction.
- The continuation operation ledger detects repeated attempts but does not suppress execution or deduplicate provider effects.
- Reality Inspection HTTP idempotency is a separate single-host file-store boundary and requires explicit durable-store configuration.
- Council working-memory persistence and full execution-state reconstruction are not implemented by this integration.
- Cross-host durable coordination is not established by browser-local IndexedDB or the single-host Reality Inspection file store.
- Queue acknowledgement is distinct from successful execution; acknowledgement failure must not be misreported as execution failure.

If MysticOS later requires multi-device or multi-host workers, the queue must move behind a server-side transactional service with an independently reviewed distributed ownership model.

## 7. Explicitly out of scope

- General provider-side effect deduplication beyond the bounded Reality Inspection HTTP path described in Section 2.9.
- Exactly-once execution guarantees across the Council queue or arbitrary external providers.
- Production Reality Proof attestation redesign.
- Founder authentication, credential provisioning, trusted-session recovery, or Founder Auth server workflows.
- Full working-memory or execution-state reconstruction.
- Cross-host queue storage or distributed lease coordination.

These concerns require separate design and verification boundaries. They must not be inferred from the queue's at-least-once delivery or checkpoint-fencing guarantees.

## 8. Consequences and review status

Council Work is designed to gain durable browser-local intent recovery and fencing protection for queue ownership transitions and checkpoint writes. The continuation operation ledger adds privacy-minimized attempt history, while the Reality Inspection HTTP path adds a separately configured, bounded idempotency boundary.

The integration remains explicitly at-least-once. The synchronous lease assertion is an observation guard, not an atomic lock around external side effects. External operations continue to require independent idempotency and recovery design.

This ADR records the intended contract and the PR-A integration-review baseline. It does not by itself certify that every requirement has been implemented or verified.

The integration remains pending until the complete diff, tests, lint, production build, durable-browser evidence, and documented lease limitations have been reviewed at the exact resulting commit.