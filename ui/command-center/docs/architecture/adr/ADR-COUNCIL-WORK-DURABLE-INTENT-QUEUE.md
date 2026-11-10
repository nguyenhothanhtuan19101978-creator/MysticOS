# ADR: Durable Council Work Intent Queue and Lease Fencing

- Status: In progress — integration review pending
- Scope: Council durable intent queue, checkpoint fencing, continuation-attempt metadata, and the bounded Reality Inspection HTTP idempotency integration
- Implementation baseline: PR-A integration review

## 1. Context

Council autonomous work must survive browser reloads and process termination without silently losing pending intent. Multiple tabs or workers may compete to process the same intent. A worker whose lease has expired must not overwrite checkpoint state after another worker has reclaimed that intent.

The PR also carries two adjacent mechanisms: a privacy-minimized continuation operation-attempt ledger and a separately persisted idempotency boundary for Reality Inspection HTTP requests. Neither changes the queue's at-least-once delivery contract.

## 2. Decision

### 2.1 Durable intent persistence

Use IndexedDB as the production persistence boundary for Council Work intents.

Persist only explicitly allowlisted intent metadata. Do not persist credentials, authentication/session material, SecurityContext objects, raw page content, screenshots, or unfiltered Reality payloads in queue records.

Production activation must fail closed when required durable storage is unavailable. It must not silently substitute an in-memory queue in production.

### 2.2 Atomic queue transitions and fencing

Queue claim, renewal, release, and acknowledgement must validate the current claim identity and lease state.

A successful claim establishes ownership using owner, claim token, fencing generation, and lease expiry. Reclaim after expiry advances the fencing generation. A previous owner must not mutate the queue using a stale claim.

### 2.3 Fenced checkpoint writes

Checkpoint persistence must validate the current claim against durable queue state.

The IndexedDB implementation must perform ownership validation and checkpoint write in one read/write transaction spanning the relevant intent and checkpoint stores. A stale generation must be rejected without persisting the stale checkpoint.

The in-memory fenced checkpoint store is a test adapter. It is not evidence of IndexedDB transaction atomicity.

### 2.4 Execution lease observation and enforcement

The activation layer renews the claim through the intent source at a periodic interval. For the IndexedDB queue, each renewal is a durable read/write operation that validates the claim identity, fencing generation, and unexpired lease before extending the lease.

The current `assertExecutionLease()` callback is synchronous and checks the local `leaseLost` flag. That flag is updated when a renewal attempt returns false or fails. The callback does **not** query IndexedDB at the instant it is called, and therefore represents the latest observed renewal result rather than a fresh, authoritative ownership read.

Consequently:

- A failed renewal is fail-closed: subsequent execution-boundary assertions throw a lease-lost error.
- A synchronous assertion alone does not prove that the durable lease is still current at that exact instant.
- `saveFenced()` remains the authoritative durable check for checkpoint persistence; it validates the current claim and writes the checkpoint in the same IndexedDB transaction.
- An external provider operation that has already started cannot necessarily be cancelled after lease loss. Provider-specific idempotency is a separate protection and is not supplied by queue fencing.

This PR must not describe the synchronous assertion as an atomic lock around an external side effect or as proof of exactly-once execution.

### 2.5 Production lifecycle

Genesis production wiring must initialize the durable queue and connect it to Council autonomous activation and work runtime.

Lifecycle failure must not silently downgrade production queue durability.

### 2.6 Continuation operation-attempt ledger

The continuation operation ledger is included as a separate, privacy-minimized record of continuation attempts. It derives a stable operation identity from canonical operation inputs and persists only hashed provenance/fingerprint fields plus allowlisted action and attempt metadata.

A repeated operation identity increments the attempt count and reports replay detection. Replay detection is diagnostic: it does **not** suppress continuation dispatch and does not establish provider-side effect deduplication.

The ledger is not part of the queue's claim/checkpoint transaction. Its persistence must not be described as exactly-once execution or as proof that an external side effect did not already occur.

### 2.7 Reality Inspection HTTP idempotency boundary

The Reality Inspection HTTP/provider idempotency path is also included in this PR as a separately bounded integration. When an operation ID is supplied, the HTTP handler requires a configured durable idempotency store and fails closed before capture if the store is unavailable.

The file-backed implementation reserves an operation identity, stores completed artifacts encrypted at rest using AES-256-GCM, returns the stored artifact for a completed replay, and refuses automatic recapture when a prior operation remains in progress or its outcome is unknown.

This mechanism is distinct from the IndexedDB intent queue and continuation-attempt ledger. Its guarantee is limited to the same stable operation ID and the configured single-host file store. It does not provide cross-host coordination, general provider idempotency, or a global exactly-once guarantee.

## 3. Delivery semantics and guarantees

The queue provides durable, lease-based, at-least-once delivery.

It does not provide exactly-once execution.

A process may perform an external side effect and terminate before acknowledging the intent. That intent may be delivered again after recovery. Side-effect handlers need stable idempotency keys and their own durable deduplication where replay would be unsafe.

The included Reality Inspection HTTP store provides a bounded, provider-specific replay boundary when configured and called with the same stable operation ID. It does not change queue delivery semantics. The continuation operation ledger records attempts but does not deduplicate effects.

Lease fencing protects queue ownership transitions and fenced checkpoint writes. It does not include unrelated external side effects in the IndexedDB transaction.

## 4. Verification requirements

Review the integration against this evidence:

1. Queue claim races result in a single current owner.
2. Expired leases can be reclaimed.
3. Stale owners are rejected after a newer fencing generation is established.
4. A stale checkpoint write is rejected atomically.
5. A current-generation checkpoint can be persisted.
6. Pending intent survives browser process restart using the same persistent browser profile.
7. Production wiring fails closed when durable storage is unavailable.
8. Renewal failure is observed and causes subsequent execution-boundary assertions to fail closed.
9. Continuation operation identity, attempt count, replay detection, and allowlisted persistence survive browser process restart.
10. Reality Inspection HTTP idempotency tests cover same-operation replay, in-progress/unknown outcomes, unavailable storage, and encrypted file persistence.
11. Council Work regression tests cover activation, recovery, post-boot consumption, intent bursts, and long-running work.
12. Changed-file lint and production build complete successfully.

In-memory fenced checkpoint adapters verify orchestration and test-boundary behavior only. They do not replace durable-browser verification for IndexedDB atomicity.

Record verification against the exact integrated commit. Evidence from a different commit or worktree must not be represented as evidence for the integrated PR-A result.

## 5. Known limitations

- Delivery is at-least-once, not exactly-once.
- The synchronous execution-lease assertion reflects the latest observed renewal result; it does not perform a fresh durable ownership read at every assertion.
- A lease may be lost while an external provider operation is already in flight; cancellation depends on provider capabilities.
- External provider side effects are outside the IndexedDB queue/checkpoint transaction.
- The continuation operation ledger detects repeated attempts but does not suppress execution or deduplicate provider effects.
- Reality Inspection HTTP idempotency is a separate single-host file-store boundary and requires explicit durable-store configuration.
- Council working-memory persistence and full execution-state reconstruction are not implemented by this PR.
- Cross-host durable coordination is not established by browser-local IndexedDB or the single-host Reality Inspection file store.
- Queue acknowledgement is distinct from successful execution; acknowledgement failure must not be misreported as execution failure.

## 6. Explicitly out of scope

- General provider-side effect deduplication beyond the bounded Reality Inspection HTTP path described in §2.7.
- Exactly-once execution guarantees across the Council queue or arbitrary external providers.
- Production Reality Proof attestation redesign.
- Founder authentication, credential provisioning, trusted-session recovery, or Founder Auth server workflows.
- Full working-memory or execution-state reconstruction.
- Cross-host queue storage or distributed lease coordination.

These concerns require separate design and verification boundaries. They must not be inferred from the queue's at-least-once delivery or checkpoint-fencing guarantees.

## 7. Consequences

Council Work gains durable browser-local intent recovery and fencing protection for queue ownership transitions and checkpoint writes. The continuation operation ledger adds privacy-minimized attempt history, while the Reality Inspection HTTP path adds a separately configured, bounded idempotency boundary.

The integration remains explicitly at-least-once. The synchronous lease assertion is an observation guard, not an atomic lock around external side effects. External operations continue to require independent idempotency and recovery design.

PR-A remains an integration candidate until the complete diff, tests, lint, production build, durable-browser evidence, and the documented lease limitations have been reviewed at the exact resulting commit.
