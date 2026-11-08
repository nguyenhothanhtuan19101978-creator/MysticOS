# ADR: Durable Council Work Intent Queue

- Status: In progress; implementation, production wiring, selected unit tests, build, and native IndexedDB adapter verification are present; production-boot and crash-window verification remain pending
- Scope: `ui/command-center/src/core/council/work`
- Decision owner: MysticOS maintainers
- Related audit item: CW-03 (durable queue), CW-04 (crash recovery), CW-06 (concurrency)

## Context

The production `CouncilWorkIntentQueue` currently stores intents in an in-memory array. Its pending-ID set only suppresses duplicates while an intent remains pending. `CouncilWorkLoop` defaults to an in-memory continuity store. The browser checkpoint store persists one active checkpoint, but it is not a durable queue and cannot preserve an arbitrary backlog of independent intents.

The production boot path constructs `CouncilWorkLoop` without an explicit durable continuity store. Consequently, a page/process restart can lose queued intents. The existing activation single-flight guard protects callers sharing one activation instance; it is not a cross-tab or cross-process lock.

The command-center runtime is browser-facing. A Node-only SQLite adapter is therefore not an appropriate default for the browser queue.

## Decision

Implement a browser-native IndexedDB-backed intent store. IndexedDB read/write transactions are the authority for queue state transitions. In-memory state may be used only as a notification/optimization layer and must never be treated as the source of truth.

Do not use `localStorage` read/modify/write sequences as a cross-tab claim lock. Do not silently fall back to an in-memory queue when IndexedDB is unavailable or persistence fails.

### Persisted record

Persist only the intent fields needed to reconstruct a work request:

- `intentId` (stable unique key)
- `requester`
- `objective`
- `question`
- `checkpoint`
- optional `resource`
- optional `resumeRootWorkId`
- `status`: `PENDING` or `CLAIMED`
- `createdAt`, `updatedAt`
- optional `leaseOwner`, `leaseExpiresAt`, `attempt`

Never persist `SecurityContext`, credentials, authentication/session state, raw page content, screenshots, or unfiltered Reality Inspection payloads. Validate the record schema on read; malformed records fail closed and are surfaced for diagnosis rather than silently discarded.

### State transitions

```text
publish:        (absent) -> PENDING
claim:          PENDING -> CLAIMED
reclaim:        expired CLAIMED -> CLAIMED (new owner + new lease)
acknowledge:    CLAIMED -> deleted / terminal tombstone
release:        CLAIMED -> PENDING
```

Each transition that changes queue ownership/state must occur in a single IndexedDB read/write transaction. Claim must select the oldest eligible record and update its lease atomically. A second tab/runtime must not be able to claim the same live lease.

A claim includes a unique owner/token and expiry. A crashed owner is recoverable only after the lease expires. Lease duration must exceed normal activation startup and be renewed for genuinely long-running work, or work must be split into bounded claim/ack units. Clock changes and stale owners must be handled conservatively.

### Consumer contract

Extend the intent-source contract with explicit acknowledgement and release semantics, preferably through a claim object:

- `claimNext({ ownerId, leaseMs })` returns an intent plus an opaque claim token, or null.
- `acknowledge(claim)` succeeds only for the current live claim token.
- `release(claim)` returns the current claim to PENDING only when the token still owns it.
- `renew(claim, leaseMs)` extends only the current owner's lease.
- `size()` is advisory and must not be used for correctness.

Keep the existing in-memory source as a test adapter, implementing the same contract. Keep subscriber notifications as hints; after every notification or startup, consumers query IndexedDB again.

Activation must validate a fresh request-scoped SecurityContext before claim. It must not persist or restore credentials. On a terminal result (`COMPLETED` or an honestly terminal `BLOCKED`), acknowledge the claim. On transient infrastructure failure, release when possible; if the process has crashed, lease expiry enables reclaim. Acknowledgement must be fenced by the claim token so an expired/stale worker cannot acknowledge another worker's claim.

### Delivery and side-effect semantics

The queue provides **at-least-once delivery**, not exactly-once execution. A crash after a side effect but before acknowledgement can cause replay. Work handlers and continuation boundaries therefore need stable idempotency keys derived from the durable `intentId`/work identity, and side effects must either be idempotent or have their own durable deduplication/commit protocol.

Do not claim effectively-once or exactly-once behavior until every side-effecting boundary has been audited and tested. A durable queue alone cannot guarantee exactly-once execution.

### Production wiring

Production boot must inject the IndexedDB-backed source explicitly. IndexedDB open/upgrade failures, quota errors, transaction aborts, and unavailable browser storage must fail closed and surface an operational error. There must be no silent ephemeral fallback in production.

The queue database should use a versioned schema and an explicit upgrade path. Database name/object-store names/indexes are constants. Keep a documented retention policy for terminal records/tombstones and a bounded cleanup operation; cleanup must never remove PENDING or unexpired CLAIMED records.


## Implementation progress (2026-11-08)

Implemented on `fix/council-work-durable-intent-queue`:

- IndexedDB adapter with atomic publish, claim, acknowledge, release, and lease renewal.
- Claim-token fencing and strict persisted-record field validation.
- BroadcastChannel notifications for cross-tab queue changes.
- Lease-expiry wakeups for idle consumers.
- Claim/ack/release activation path, fresh SecurityContext revalidation after claim, and lease renewal during execution.
- Production Genesis boot injects IndexedDB explicitly and fails closed when unavailable; the volatile in-memory adapter is permitted only under Vitest's `MODE === "test"`.
- Production demand formation now awaits persistence and does not mark a candidate formed when persistence fails.
- In-memory claim-contract and activation retry tests have been added.

- A deterministic continuation crash-window regression test has been added at `src/core/council/work/__tests__/CouncilWorkLoopCrashWindow.test.ts`. It injects a failure after the continuation executor returns but before the next request checkpoint is written, restarts the work loop against the retained checkpoint, and asserts that the continuation is delivered again. Its fake effect boundary uses a stable work/action key to demonstrate the required deduplication contract. This test is newly committed and still requires execution on Machine 2; it is not evidence that production continuations already have a durable idempotency ledger.

- A Playwright/Chromium verification harness exercises the adapter against native IndexedDB, including cross-tab claim contention, lease-expiry fencing, and pending-intent persistence across page reload. Machine 2 reported `DURABLE_QUEUE_BROWSER_VERIFICATION=PASS` for all three checks using `npm run test:council:durable-browser`.

User-reported verification on Machine 2:

- 4 Vitest files passed, 15 tests passed, including the production civilization-director demand path.
- `npm run build` completed successfully (`tsc -b` and `vite build`); Vite emitted only the existing large-chunk advisory.

Not yet verified:

- Production Genesis boot wiring has not yet been exercised in a real browser profile to prove the runtime consumes the IndexedDB adapter rather than only testing adapter construction directly.
- Abrupt tab termination and browser-process restart have not been tested; the current browser harness verifies page reload and lease expiry, not process death.
- The full crash-window matrix (before claim, after claim/before work, during work, after side effect/before ack, and after ack) remains outstanding.
- Delivery remains at-least-once; external side-effect idempotency is not yet proven.

## Required verification

1. FIFO ordering for eligible PENDING records.
2. Duplicate publish is rejected atomically across two queue instances.
3. Two independent queue instances racing to claim produce exactly one live claim for a given intent.
4. A valid claim cannot be acknowledged or released by a stale/foreign token.
5. Release returns an intent to PENDING and preserves its stable ID.
6. Expired CLAIMED records can be reclaimed; unexpired claims cannot.
7. Restart test: queue instance A publishes and claims; A is discarded; after lease expiry queue instance B opens the same IndexedDB database and reclaims the intent.
8. Persistence failure rejects publish/claim/ack; no in-memory success is reported.
9. Persisted records reject credential/security fields and malformed schemas.
10. Activation validates fresh SecurityContext before claim and never stores it.
11. Crash-window tests cover: before claim, after claim/before work, during work, after side effect/before ack, and after ack.
12. Production boot wiring test proves the durable adapter is the configured source; merely testing the adapter is insufficient.

## Rollout sequence

1. Land this contract/ADR and confirm browser persistence constraints.
2. Add the IndexedDB adapter and deterministic adapter tests.
3. Add a shared in-memory adapter contract suite.
4. Refactor activation to claim/ack/release without changing decision authority semantics.
5. Wire IndexedDB explicitly in production boot; fail closed when unavailable.
6. Native IndexedDB Chromium verification is now passing on Machine 2 for cross-tab claim contention, stale-token fencing after lease expiry, and page-reload persistence. Add production-boot and abrupt-tab-termination crash-window coverage.
7. Run focused Vitest files, command-center build, then the relevant production E2E tests on Machine 2.
8. Keep this work in its own PR. Do not merge or modify `main` until the evidence is reviewed.

## Known limitations

- IndexedDB is durable within a browser origin/profile, not a cross-device or cross-browser shared queue.
- Clearing site data, browser profile loss, or storage eviction can still remove the database. If MysticOS later needs multi-device/multi-host workers, move the queue behind a server-side transactional service.
- Browser tabs may be suspended. Lease expiry and renewal policy must account for throttling; stale owners are fenced by claim tokens.
- At-least-once replay can repeat external side effects unless those boundaries are independently idempotent.
