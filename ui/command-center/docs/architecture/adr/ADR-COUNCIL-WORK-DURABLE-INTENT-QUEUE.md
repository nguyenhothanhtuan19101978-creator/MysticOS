# ADR: Durable Council Work Intent Queue and Lease Fencing

- Status: In progress — integration review pending
- Scope: Council Work durable intent queue and lease fencing
- Implementation baseline: PR-A integration review

## 1. Context

Council autonomous work must survive browser reloads and process termination without silently losing pending intent. Multiple tabs or workers may compete to process the same intent. A worker whose lease has expired must not overwrite checkpoint state after another worker has reclaimed that intent.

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

### 2.4 Execution lease assertions

The Council Work execution path must assert lease ownership around protected execution boundaries and before checkpoint persistence.

Lease loss must fail closed. A stale worker must not continue writing checkpoints as if it still owns the intent.

Lease assertions do not imply that an already-running external provider operation can be cancelled. Cancellation depends on provider capabilities.

### 2.5 Production lifecycle

Genesis production wiring must initialize the durable queue and connect it to Council autonomous activation and work runtime.

Lifecycle failure must not silently downgrade production queue durability.

## 3. Delivery semantics and guarantees

The queue provides durable, lease-based, at-least-once delivery.

It does not provide exactly-once execution.

A process may perform an external side effect and terminate before acknowledging the intent. That intent may be delivered again after recovery. Side-effect handlers therefore need stable idempotency keys and their own durable deduplication where replay would be unsafe.

Lease fencing protects queue ownership and fenced checkpoint writes. It does not include unrelated external side effects in the IndexedDB transaction.

## 4. Verification requirements

Review the integration against this evidence:

1. Queue claim races result in a single current owner.
2. Expired leases can be reclaimed.
3. Stale owners are rejected after a newer fencing generation is established.
4. A stale checkpoint write is rejected atomically.
5. A current-generation checkpoint can be persisted.
6. Pending intent survives browser process restart using the same persistent browser profile.
7. Production wiring fails closed when durable storage is unavailable.
8. Council Work regression tests cover activation, recovery, post-boot consumption, intent bursts, and long-running work.
9. Changed-file lint and production build complete successfully.

In-memory fenced checkpoint adapters verify orchestration and test-boundary behavior only. They do not replace durable-browser verification for IndexedDB atomicity.

Record verification against the exact integrated commit. Evidence from a different commit or worktree must not be represented as evidence for the integrated PR-A result.

## 5. Known limitations

- Delivery is at-least-once, not exactly-once.
- External provider side effects are outside the IndexedDB queue/checkpoint transaction.
- An in-flight provider operation cannot necessarily be cancelled after lease loss.
- The allowlisted working-memory journal is metadata, not full reconstruction of all execution memory.
- Cross-host durable coordination is not established by browser-local IndexedDB.
- Queue acknowledgement is distinct from successful execution; acknowledgement failure must not be misreported as execution failure.

## 6. Explicitly out of scope

- Continuation operation-attempt ledger and its production injection.
- Continuation/provider side-effect deduplication or exactly-once claims.
- Reality Inspection HTTP idempotency, replay artifact storage, or recovery authorization workflows.
- Production Reality Proof attestation redesign.
- Founder authentication, credential provisioning, trusted-session recovery, or Founder Auth server workflows.
- Full working-memory or execution-state reconstruction.
- Cross-host queue storage.

These concerns require separate design and verification boundaries. They must not be pulled into this integration merely because they appear in the broader source ADR or neighboring PRs.

## 7. Consequences

Council Work gains durable browser-local intent recovery and fencing protection for queue ownership and checkpoint writes.

The implementation remains explicitly at-least-once. External side effects continue to require independent idempotency and recovery design.

PR-A remains an integration candidate until the complete diff, tests, lint, production build, and durable-browser evidence have been reviewed at its exact resulting commit.