# ADR: Durable Council Work Intent Queue

- Status: In progress; IndexedDB queue, production Genesis wiring, queue and working-memory metadata browser hard-kill recovery, malformed-record fail-closed coverage, continuation operation-attempt ledger hard-kill recovery, focused ledger tests, production build, and Reality Inspection durable idempotent replay are verified on Machine 2 (user-reported 2026-11-08). The Reality Inspection HTTP E2E passed 2/2 tests, including repeated operation identity returning the exact same committed artifact and proofId with durable replay headers. A further live Windows runtime check on 2026-12-20 verified the local encrypted file store across first use, same-process replay, and replay after an integrated runtime process restart. Cross-host storage and full execution-state persistence remain open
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
- A separate IndexedDB working-memory metadata journal now records an allowlisted projection of decision-context/evidence-finding outcomes. It stores SHA-256 hashes of work/checkpoint identities plus assessment, severity, decision-ready flag, event type, and timestamp only; raw questions, objectives, URLs, evidence content, screenshots, full decision-context objects, and SecurityContext are excluded.
- The boot communication path opens and validates this journal before constructing Council working-memory runtimes. Outside Vitest mode, missing IndexedDB fails closed. The decision-context invocation awaits durable metadata writes before returning a remembered result; persistence errors therefore fail the work path rather than reporting volatile success as durable.
- This journal is a recovery/audit metadata layer, not a serializer for full working memory: it cannot reconstruct evidence or authorize a decision after restart. Existing rich in-memory entries remain volatile.
- A Chromium hard-kill verification stage has been added to `tools/council/verify-durable-intent-queue-browser-crash.ts`. It writes a decision-context metadata record, inspects the raw object-store schema for allowlisted fields and absence of plaintext identity/request data, kills the Chromium process tree without graceful close, relaunches with the same profile, and verifies the metadata survives. Machine 2 reported `COUNCIL_WORKING_MEMORY_HARD_KILL_VERIFICATION=PASS`; the persisted schema contained only allowlisted hashed identity and outcome metadata, and plaintext work ID, checkpoint, requester, objective, and question were absent.

- A deterministic continuation crash-window regression test exists at `src/core/council/work/__tests__/CouncilWorkLoopCrashWindow.test.ts`. Machine 2 reported 1/1 PASS: it injects a failure after the continuation executor returns but before the next request checkpoint is written, restarts the work loop against the retained checkpoint, and confirms replay. Its fake effect boundary uses a stable work/action key; this proves the replay window and demonstrates the deduplication contract, but does not prove production continuations already have a durable idempotency ledger.

- A Playwright/Chromium verification harness exercises the adapter against native IndexedDB, including cross-tab claim contention, lease-expiry fencing, and pending-intent persistence across page reload. Machine 2 reported `DURABLE_QUEUE_BROWSER_VERIFICATION=PASS` for all three checks using `npm run test:council:durable-browser`.
- Machine 2 also reported `DURABLE_QUEUE_HARD_KILL_VERIFICATION=PASS`: Chromium was terminated without graceful context close; the IndexedDB claim survived; after lease expiry a new browser process reclaimed and acknowledged it using the same profile. The harness additionally reported `GENESIS_DURABLE_QUEUE_WIRING_VERIFICATION=PASS`, confirming production-mode `GenesisActivation` selected IndexedDB and activation/runtime shared the same queue instance.

User-reported follow-up verification on Machine 2 (2026-11-08):

- Focused working-memory and boot-observation tests: 2 files / 3 tests passed.
- `npm run test:council:durable-crash`: `DURABLE_QUEUE_HARD_KILL_VERIFICATION=PASS`; queue claim survived abrupt Chromium process-tree termination and was reclaimed/acknowledged by a new process using the same profile.
- The same harness reported `COUNCIL_WORKING_MEMORY_HARD_KILL_VERIFICATION=PASS`; allowlisted hashed identity/outcome metadata survived abrupt termination, and plaintext work ID, checkpoint, requester, objective, and question were not persisted.
- Genesis wiring probe: `GENESIS_DURABLE_QUEUE_WIRING_VERIFICATION=PASS`; activation and runtime used the same IndexedDB queue instance outside test mode.
- `npm run build` completed successfully (`tsc -b` and `vite build`, 1,154 modules). Vite emitted the existing large-chunk advisory for `extends-...js` (876.88 kB); build succeeded.
- At this stage the journal hard-kill check verified persistence only; a later follow-up added an explicit `initialize()` + `getRecoveredMetadata()` read/rehydration assertion after Chromium restart (see the 2026-11-08 follow-up below).

User-reported verification on Machine 2 (2026-11-08):

- `CouncilWorkLoopCrashWindow.test.ts`: 1 file / 1 test passed.
- Related Council activation/checkpoint/working-memory suites: 4 files / 24 tests passed.
- `npm run build` completed successfully (`tsc -b` and `vite build`, 1,153 modules); Vite emitted a large-chunk advisory for `extends-...js` (876.88 kB), not a build failure.

Not yet verified:

- Production Genesis wiring and abrupt browser-process termination have now been exercised by the hard-kill harness; this is a Vite/browser harness, not a deployed production-build browser test.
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


### Continuation effect-boundary audit (2026-11-08)

The current production continuation path has been traced through `CouncilWorkContinuationExecutor`, `bootCommunication`, and the Bí Cảnh invocations:

- `ACQUIRE-EVIDENCE` / `VERIFY-EVIDENCE-AUTHORITY` call `GET_BICANH_AUTONOMOUS_EVIDENCE_WORK`. The registered handler invokes `CouncilBicanhAutonomousEvidenceWorkInvocation`, which acquires an evidence bundle and invokes the decision-context working-memory path.
- `CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation` remembers decision context and records evidence findings. `CouncilWorkingMemoryRuntime` derives a stable entry ID from work ID + checkpoint, so a replay can replace an existing entry in the same store instance.
- The full entries remain volatile: `CouncilEvidenceWorkingMemoryStore` and `CouncilDecisionContextWorkingMemoryStore` still hold rich records in private in-memory arrays. A separate IndexedDB metadata journal now persists only hashed identities and allowlisted outcome metadata; it does not restore the original evidence or decision context.
- `INSPECT-REALITY` calls `CouncilBicanhRealityInspectionInvocation`. A successful artifact is written through `CouncilRealityInspectionMemoryIntegration` to the same in-memory evidence store, keyed by `proofId`. This is deduplicated only while that store instance survives.
- `COMPLETE-DECISION-CONTEXT` queries the decision-context handler. No separate durable effect ledger was found in the traced path.

Conclusion: the known memory writes have useful stable identities/upsert behavior within one runtime, but they do not survive a browser/process restart. The queue's IndexedDB durability does not make evidence/decision working memory or the continuation checkpoint/continuity state durable. The first privacy-minimized persistence slice is implemented, but durable reconstruction of full working memory and a production side-effect ledger remain out of scope. External POST providers must be classified by their server-side semantics before assuming they are read-only or safely repeatable.


User-reported follow-up verification on Machine 2 (2026-11-08, after journal rehydration harness update):

- `npm run test:council:durable-crash` completed all three stages successfully: `DURABLE_QUEUE_HARD_KILL_VERIFICATION=PASS`, `COUNCIL_WORKING_MEMORY_HARD_KILL_VERIFICATION=PASS`, and `GENESIS_DURABLE_QUEUE_WIRING_VERIFICATION=PASS`.
- The working-memory stage now terminates Chromium with the metadata journal committed, relaunches Chromium with the same profile, constructs a fresh persistence instance, calls `initialize()`, and reads the validated snapshot through `getRecoveredMetadata()`. Exactly one expected metadata record was recovered; the harness also verified the persisted record contained only allowlisted hashed identity/outcome metadata and no plaintext work ID, checkpoint, requester, objective, or question.
- This establishes browser hard-kill persistence plus the persistence adapter's validated metadata snapshot rehydration path. It does not reconstruct rich evidence/context objects, feed them into the volatile working-memory stores, or grant decision authority.
- The same run re-confirmed queue lease recovery and production Genesis queue-instance sharing. No build was run in this follow-up turn; the immediately preceding user-reported build had succeeded with only the existing large-chunk advisory.
- A dedicated Chromium/IndexedDB negative test now injects an otherwise plausible metadata row containing `unexpectedSensitiveField` with plaintext and asserts a fresh persistence instance rejects `initialize()` with the malformed/non-allowlisted journal error. Machine 2 reported `COUNCIL_WORKING_MEMORY_MALFORMED_RECORD_REJECTION=PASS`.


User-reported verification on Machine 2 (2026-11-08, malformed-record fail-closed extension):

- `npm run test:council:durable-crash` passed all four verification stages: `DURABLE_QUEUE_HARD_KILL_VERIFICATION=PASS`, `COUNCIL_WORKING_MEMORY_HARD_KILL_VERIFICATION=PASS`, `COUNCIL_WORKING_MEMORY_MALFORMED_RECORD_REJECTION=PASS`, and `GENESIS_DURABLE_QUEUE_WIRING_VERIFICATION=PASS`.
- The negative test injected a structurally plausible metadata record with an additional `unexpectedSensitiveField` containing plaintext. A fresh persistence instance called `initialize()` and rejected the journal with the expected malformed/non-allowlisted error. This verifies unknown-field rejection at the real IndexedDB read/rehydration boundary.
- `npm run build` completed successfully (`tsc -b && vite build`, 1,154 modules, 775 ms). Vite retained the existing advisory that `extends-...js` is 876.88 kB; no build failure was reported.
- Combined with the prior hard-kill/recovery result, the browser harness now covers queue lease recovery, metadata write + hard-kill + validated rehydration, rejection of an unexpected sensitive field, and production Genesis queue-instance sharing.


### Continuation idempotency boundary audit (2026-11-08)

The first continuation idempotency implementation must not be a generic started/completed flag around the executor. Source inspection found a crash window in which an effect can succeed but the process can die before a completion marker is committed; replaying an IN_PROGRESS operation is still at-least-once unless the effect provider itself accepts and durably deduplicates a stable operation key.

Observed boundaries:

- ACQUIRE-EVIDENCE / VERIFY-EVIDENCE-AUTHORITY call GET_BICANH_AUTONOMOUS_EVIDENCE_WORK. The invocation performs evidence discovery/acquisition, evaluates authority, then remembers decision context and evidence findings. The rich memory writes are upserts within their current in-memory stores, while the separate metadata journal uses deterministic event/work/checkpoint hashes. That protects repeated metadata writes for the same identity, but does not create a durable continuation receipt or restore rich results.
- INSPECT-REALITY calls CouncilRealityInspectionHttpProvider.inspect(), which issues an HTTP POST to /__mysticos/council/reality-inspection. The request currently carries an empty JSON body and no idempotency key. The Vite handler invokes a browser artifact producer; a retry may capture a new artifact with a new proof identity. CouncilRealityInspectionMemoryIntegration stores by proofId, so separate captures are not guaranteed to deduplicate.
- COMPLETE-DECISION-CONTEXT invokes GET_BICANH_EVIDENCE_DECISION_CONTEXT. The path may perform resource discovery, reality assessment, and dashboard snapshot retrieval. It does not currently accept or propagate an operation idempotency key.
- CouncilWorkLoop executes a continuation before it persists the next request/checkpoint. A crash after the executor returns but before the next checkpoint is saved can replay that continuation. The existing crash-window regression proves the replay window; its fake effect boundary demonstrates a contract, not production deduplication.

Implementation constraint / decision:

1. Derive a stable operation identity from immutable continuation provenance (rootWorkId, source work/checkpoint, source next-work item ID, action, and a canonical request fingerprint). Do not use a timestamp, random ID, or the current claim owner as the idempotency identity.
2. Persist only privacy-reviewed operation metadata and hashes in IndexedDB. Never persist SecurityContext, credentials, raw evidence, screenshot/page content, or unfiltered provider responses as an idempotency receipt.
3. Introduce explicit provider capabilities for idempotency. A provider may claim deduplication only when it durably binds the operation key to the effect/result and returns the same semantic result for retries. For the Reality Inspection POST boundary, add server-side idempotency storage and request-key validation before enabling automatic retry suppression.
4. A local IN_PROGRESS / COMPLETED ledger without atomic coupling to the effect provider is an observability/recovery journal only. It must not be described as exactly-once and must not skip a replay whose result cannot be safely reconstructed.
5. Until each external boundary supports and tests this protocol, retain the queue's at-least-once contract and explicitly classify replayable reads, locally idempotent writes, and non-deduplicated external captures separately.


### Continuation operation-attempt ledger implementation (2026-11-08; awaiting Machine 2 verification)

A first durable metadata-only ledger slice has been added:

- `CouncilContinuationOperationLedger` defines a stable operation identity from root work ID, source work ID, source checkpoint, source next-work item ID, action, and a canonical request fingerprint.
- The identity and every provenance/request field are SHA-256 hashed before persistence. IndexedDB stores only hashes, the allowlisted action, attempt count, and first/last-seen timestamps. Raw requester/objective/question/resource values, evidence, page content, screenshots, and SecurityContext are not written to this ledger.
- `recordAttempt()` uses a single IndexedDB read/write transaction to increment the attempt count. It validates the persisted schema and rejects a conflicting record whose hashes/action do not match the operation identity.
- `CouncilWorkLoop` records the operation attempt before dispatch and logs a detected replay. It deliberately does not skip execution, return a cached result, or claim exactly-once behavior. Provider-side durable deduplication is still required before any replay can safely be suppressed.
- Production `bootCommunication` initializes and injects the IndexedDB ledger. The in-memory adapter is selected only when IndexedDB is absent in the test-mode boot path.
- Unit coverage asserts stable identity, replay count progression, identity changes when immutable provenance changes, and rejection of incomplete provenance. The existing crash-window test now asserts that the loop records the same operation ID as attempt 1 before the simulated crash and attempt 2 on replay while execution remains enabled.
- The Chromium hard-kill harness has been extended to record two attempts, terminate Chromium, reopen the same ledger database, and assert that the next attempt is the same operation ID with count 3. It also checks that the raw object-store record contains only the allowlisted hashed metadata fields.

This is a durable replay-observation ledger, not an effect receipt. It closes neither the effect-success/receipt crash window nor the provider idempotency requirement. The queue and continuation execution semantics remain at-least-once.

### Reality Inspection operation identity propagation (2026-11-08)

The continuation operation ID is now propagated from the durable operation-attempt ledger through the execution path:

- CouncilWorkLoop passes the SHA-256 operation ID returned by recordAttempt() into CouncilWorkContinuationExecutor.execute().
- CouncilWorkContinuationExecutor forwards the identity to CouncilBicanhRealityInspectionInvocation.
- CouncilBicanhRealityInspectionInvocation passes it to the provider; CouncilRealityInspectionHttpProvider validates the 64-character lowercase SHA-256 form and sends it as X-Council-Operation-Id.
- CouncilRealityInspectionNodeHandler validates the incoming header before starting browser capture, forwards it to the producer boundary, and echoes it in the response. The response explicitly declares X-Council-Operation-Mode: AT_LEAST_ONCE; the HTTP provider verifies both the echoed identity and this delivery mode.
- Tests cover identity propagation through the continuation executor, HTTP request/response correlation, mismatched acknowledgement rejection, malformed header rejection before capture, and explicit at-least-once declaration.

This change establishes end-to-end operation correlation and input validation only. The Node handler still invokes a new browser capture for every accepted request. No durable server-side result store, provider-side deduplication, or same-result replay is implemented. The endpoint therefore remains at-least-once, and no replay is suppressed. Do not interpret the operation header as an idempotency guarantee.


### Reality Inspection encrypted durable idempotency store (2026-11-08)

A server-side result store has been implemented for the Vite Node Reality Inspection boundary.

Storage contract:

- The stable SHA-256 continuation operation ID is the unique file key. Reservation uses exclusive file creation, so two requests on the same host cannot both become the producer for the same operation.
- The initial IN_PROGRESS reservation is fsynced before browser capture starts. A successful artifact is encrypted and written to a temporary file, fsynced, then atomically renamed over the reservation before the HTTP response is sent.
- Artifact payloads include target URL, title, visible text, headings, and proof metadata. These are sensitive observations, so the complete artifact record is encrypted at rest with AES-256-GCM. The 32-byte key is supplied through MYSTICOS_REALITY_IDEMPOTENCY_ENCRYPTION_KEY and is not written to the store. Only the opaque operation hash remains visible in the filename/envelope.
- The store directory is created with owner-only permissions (0700), record files with owner-only permissions (0600), and the directory permissions are tightened on initialization.
- A completed operation returns the same stored artifact on replay and sets X-Council-Operation-Mode: DURABLE_IDEMPOTENT plus X-Council-Operation-Replayed: true.
- The HTTP provider requires DURABLE_IDEMPOTENT for every request carrying an operation ID and rejects AT_LEAST_ONCE acknowledgements. Synthetic/offline fallback is forbidden whenever an operation ID is present, even if a test caller enabled fallback.
- If the operation is already IN_PROGRESS, the record is corrupt, the encryption key changed, or storage is unavailable, the handler refuses to start another capture. An unresolved operation returns HTTP 409; unavailable/corrupt storage returns HTTP 503.
- If the producer throws after reservation, the reservation intentionally remains IN_PROGRESS. The system cannot know whether capture/effect work occurred before the failure; it must not automatically repeat that effect under the same operation ID.
- Requests without an operation ID retain the explicitly weaker AT_LEAST_ONCE path. Council continuations send an operation ID, so they require the durable store to be configured; otherwise the handler fails closed before capture.

Vite development-server configuration:

- MYSTICOS_REALITY_IDEMPOTENCY_STORE_DIR must point to a persistent local directory outside disposable build output.
- MYSTICOS_REALITY_IDEMPOTENCY_ENCRYPTION_KEY must be a stable 64-character lowercase hex encoding of 32 random bytes. Keep it outside source control and do not rotate it without a planned migration; a key mismatch makes existing records unreadable and causes fail-closed behavior.
- Both settings are required to enable durable idempotency. The Vite middleware remains a development-server integration, not a deployed multi-host production service.

Verification and limits:

- Focused tests cover completed-result replay using a newly constructed store instance over the same directory, encrypted-at-rest content, concurrent duplicate rejection while IN_PROGRESS, refusal to recapture after producer failure, wrong-key rejection, and malformed operation IDs. The Vite E2E runtime provisions an isolated temporary encrypted store/key, and the HTTP E2E exercises two identical operation-key requests and asserts the second response returns the exact same committed artifact.
- Machine 2 verification is now complete for the local Vite HTTP boundary as recorded below. The store remains single-host filesystem persistence; this does not establish cross-host or distributed idempotency.
- This is single-host filesystem durability across Node/Vite process restarts when the same directory and key remain available. It is not a distributed lock or multi-host transactional store. Windows directory fsync support is not consistently available; file contents are fsynced, but power-loss durability of directory metadata requires platform-specific validation.
- IN_PROGRESS records are deliberately retained indefinitely. No automatic TTL, garbage collection, or manual recovery/reset command is provided. An operator must investigate an unresolved operation before deciding whether a new operation identity is safe.
- The store persists the artifact contract, not raw screenshot bytes or the full RealityEvidence object. It does persist visible page text and target URL inside the encrypted record.


User-reported Machine 2 verification (2026-11-08, durable Reality Inspection replay):
- After fast-forwarding Machine 2 to `2eebf409`, `npx vitest run src/core/bicanh/consultation/reality/CouncilRealityInspectionHttpProvider.e2e.test.ts --reporter=verbose` passed 1 test file / 2 tests.
- The repeated-operation test passed (4,969 ms): the first request committed the artifact; the second request with the same 64-character operation identity returned HTTP 200, declared `DURABLE_IDEMPOTENT`, marked the response as replayed, and returned an artifact equal to the first response with the same `proofId`.
- E2E runtime cleanup completed; the 5173 server was confirmed not listening after shutdown. Earlier output from the same runtime test also confirmed the 5174 browser server closed.
- Machine 2 also reported `npm run build` passing (`tsc -b` and Vite build) and `npm run test:council:durable-crash` passing queue hard-kill recovery, working-memory metadata recovery, continuation operation-ledger recovery, malformed metadata rejection, and Genesis durable queue wiring.
- The Vite build emitted only the existing non-fatal chunk-size warning for `extends-C6WZBGcf.js` (876.88 kB).

### Reality Inspection storage portability boundary (2026-11-08)

The Reality Inspection idempotency storage contract is now separated from its filesystem implementation:

- `CouncilRealityInspectionIdempotencyStore.ts` owns the adapter contract and shared typed failure codes.
- `CouncilRealityInspectionFileIdempotencyStore` remains the configured Vite E2E/local implementation and is explicitly single-host. Its exclusive file reservation is not a distributed lock and must not be placed on an arbitrary network filesystem and described as cross-host safe.
- `CouncilRealityInspectionNodeHandler` depends only on the storage contract, not on the filesystem implementation. A future transactional adapter can therefore be injected without changing HTTP delivery semantics.
- No PostgreSQL/shared transactional database is currently provisioned. Cross-host idempotency is **not implemented or verified**; the current `DURABLE_IDEMPOTENT` response describes the configured store's guarantee within its supported deployment boundary only.

Before enabling multiple hosts, provision a shared transactional database and implement/test an adapter with:
1. A unique constraint on operation identity and atomic reservation.
2. Durable encrypted result storage committed before returning success.
3. Concurrent multi-instance tests proving one producer invocation and identical committed replay.
4. Explicit handling for abandoned `IN_PROGRESS` records; do not automatically recapture an uncertain browser effect.
5. Secret-managed encryption keys and a documented key-rotation/recovery procedure.

The browser capture and database commit are not one atomic transaction. A crash after capture but before result commit remains an unknown-outcome state and must fail closed unless the producer itself gains an idempotent result-retrieval protocol.

### Reality Inspection idempotency read-only status inspection (2026-11-08)

A read-only operational status capability has been added to the shared idempotency storage contract:

- `getStatus(operationId)` reports only `NOT_FOUND`, `IN_PROGRESS` with its creation timestamp, or `COMPLETED` with creation/completion timestamps.
- The filesystem adapter validates the SHA-256 operation identity, authenticates/decrypts an existing record, and returns only the status metadata. It never returns the stored artifact, URL, title, visible page text, or proof payload.
- A missing operation is reported as `NOT_FOUND`; malformed identities and corrupt/wrong-key records fail closed.
- Status inspection is read-only. It does not delete, reclaim, reset, or retry an `IN_PROGRESS` reservation. An uncertain capture outcome still requires operator investigation and an independently justified recovery decision.
- Tests cover missing, in-progress, completed, wrong-key/corrupt, and malformed-identity inspection paths. Machine 2 verification completed (user-reported 2026-11-08): 3 test files / 18 tests passed; `npm run build` passed (`tsc -b` and Vite production build, 1,155 modules, 781 ms). Vite emitted the existing non-fatal large-chunk advisory for `extends-GBC1XgHW.js` (876.88 kB).

This is an operator visibility primitive, not a recovery or administrative reset mechanism. The adapter remains single-host filesystem storage; cross-host coordination still requires a shared transactional store.

### Reality Inspection conservative recovery assessment (2026-11-08)

A pure, read-only recovery decision layer has been added in `CouncilRealityInspectionRecoveryProtocol.ts`:

- `NOT_FOUND` is classified as `NO_PRIOR_OPERATION`; the same stable operation identity may be started. The storage adapter's atomic exclusive reservation remains the authority.
- `COMPLETED` is classified as `COMMITTED_RESULT_AVAILABLE`; callers should replay the committed result through the idempotency store, never invoke the producer directly.
- `IN_PROGRESS` is classified as `UNKNOWN_EFFECT_OUTCOME`; the only permitted action is `STOP_AND_INVESTIGATE`, with human review required. Age, timeout, process liveness, and operator assertion do not authorize reset or recapture.
- The assessment contains status guidance only. It is not an authorization token, does not mutate storage, does not expose the artifact, and provides no reset/delete/recapture operation.
- Focused unit tests cover all three states and assert the uncertain state remains fail-closed. Machine 2 verification completed (user-reported 2026-11-08): Reality Inspection focused suite passed with 4 test files / 22 tests; `npm run build` passed (`tsc -b` and Vite production build, 1,155 modules, 788 ms). The existing non-fatal large-chunk advisory remains for `extends-GBC1XgHW.js` (876.88 kB).

This is the first recovery-protocol slice: inspect + classify + decision gate. It intentionally does not implement an administrative override, reservation reset, or audit-log mutation. Those require an authenticated operator identity, durable append-only audit storage, and a producer-side way to establish or retrieve the original effect result. Until those exist, an unresolved `IN_PROGRESS` record remains blocked for manual investigation; do not mint a new operation identity merely to bypass it.



### Reality Inspection authenticated recovery audit boundary (2026-11-08)

The first Phase D slice adds `CouncilRealityInspectionRecoveryAudit.ts` and focused tests:

- Review requires the injected authorizer to confirm `REALITY_OPERATION_RECOVERY_REVIEW` for an operator identity supplied by a trusted server-side authentication boundary. The service does not authenticate a caller or trust a raw request-body identity.
- The audit event records a hashed operation identity, operator ID, capability, constrained decision, reason, timestamp, event ID, previous-event hash pointer, and SHA-256 event hash. It does not persist the raw operation ID or artifact.
- Authorization and input validation occur before the audit store append. Unauthorized or malformed requests produce no audit write.
- The audit-store interface contract requires durable atomic append and prohibits mutation/deletion. The service has no reset, delete, recapture, or reservation mutation API.
- Tests cover authorized append, unauthorized denial, invalid identities, insufficient reason, invalid previous hash, and absence of reset/recapture methods.

**Important implementation boundary:** this commit supplies the authorization/audit service contract and test doubles, not a production authenticated-session adapter or durable append-only filesystem/database implementation. The event hash includes the supplied previous-event hash pointer, but chain-head selection, concurrent append serialization, durable tamper-evident verification, retention, and key management must be implemented by a concrete store before production use. No recovery decision in this phase authorizes clearing `IN_PROGRESS` or rerunning the producer.


#### Machine 2 verification — authenticated recovery audit boundary (2026-11-08)

User-reported verification on Machine 2:

- Reality Inspection focused test run: **5 test files passed, 27 tests passed** (Vitest duration 33.60s).
- `npm run build`: **passed** — TypeScript project build and Vite production build completed; 1,155 modules transformed (856ms).
- Existing non-fatal Vite chunk-size warning remains: `extends-GBC1XgHW.js` is 876.88 kB after minification.

This verifies the current Phase D authorization/audit service contract and the tested Reality Inspection boundary. It does **not** verify a production durable audit store, authenticated-session adapter, cross-process chain-head serialization, or tamper-evident recovery after restart; those remain open.


### Phase D.2 — single-host durable recovery audit log (2026-11-08)

Added `CouncilRealityInspectionFileRecoveryAuditStore.ts`:

- Stores newline-delimited JSON events in `recovery-audit.jsonl` under a configured directory with owner-only directory/file modes where supported.
- Each append obtains an exclusive `wx` lock file, verifies the complete existing log and current chain head, rejects stale/concurrent event heads and duplicate event IDs, appends one complete line, and fsyncs the log before releasing the lock.
- Every read/append validates event schema, previous-event linkage, unique event IDs, and SHA-256 over the canonical event payload. A malformed line, incomplete tail, broken link, or hash mismatch fails closed; no truncation or repair is attempted.
- The audit service now asks the store for its latest chain head rather than trusting a caller-provided previous hash. A writer that races after reading the head is rejected by the store and must retry as a new review attempt.
- Tests cover restart persistence, tamper detection, concurrent writers/stale heads, and incomplete trailing records.

**Operational limits:** this is a single-host filesystem adapter, not distributed storage. A process crash can leave the exclusive lock file behind; writes then remain blocked until an operator inspects the host and resolves the stale lock out-of-band. The SHA-256 chain is tamper-evident, not tamper-proof: an actor able to rewrite the entire log can recompute it. Protect the directory and export independent checkpoints for stronger assurance. The adapter is not yet wired to Vite/production or an authenticated-session source; no production recovery review is enabled by these commits.


#### Machine 2 verification — user-reported (2026-11-08)

- Reality test suite: **13 test files passed, 46 tests passed**; duration 43.22s.
- HTTP boundary reported `statusCode: 200`.
- `npm run build`: **PASS**; TypeScript project build and Vite production build completed, 1155 modules transformed, 869ms.
- Existing non-fatal chunk warning remains: `extends-GBC1XgHW.js` is 876.88 kB after minification (gzip 232.67 kB).

This verification records the user's Machine 2 output. It confirms the current Reality test suite and production build, but does not by itself establish multi-process crash-lock recovery, authenticated operator integration, or production endpoint wiring for the recovery audit store.


### Phase D.3 — trusted-session recovery review authorization boundary (2026-11-08)

Implemented the first security integration slice:

- Added `REALITY_OPERATION_RECOVERY_REVIEW` to the central `SecurityCapability` type. This is a type-level capability only; Founder authentication activation continues to grant only its existing `EVIDENCE_READ` capability. Successful login does **not** imply recovery-review authorization.
- Recovery audit operator input now carries an opaque session credential alongside the operator ID. The credential is validated for shape, passed only to the authorizer, and never written into the audit event.
- Added `CouncilRealityInspectionRecoverySessionAuthorizer`, which resolves the opaque credential through an injected trusted server-side session resolver and requires: VALID context, verified FOUNDER identity matching the operator ID, AUTHENTICATED state, ACTIVE session, recent non-future last activity (default 15-minute idle limit), and explicit `REALITY_OPERATION_RECOVERY_REVIEW` capability.
- The adapter deliberately does not use the process-global `SecurityContextManager`; that singleton is not proof of ownership of a server-side HTTP session.
- Added tests for successful authorization, missing/malformed credentials, missing session, identity mismatch, unverified identity, expired/inactive context, missing capability, and stale/future activity.

**Not yet production-wired:** the repository's current Founder authentication runtime does not issue or persist this recovery capability, and no server-side session resolver implementation or HTTP cookie-to-session adapter has been connected. The new authorizer is fail-closed until a trusted server session store is supplied and the capability is explicitly granted through an approved authorization policy. Do not accept operator identity or session credential from request JSON. No recovery endpoint or operation reset/recapture behavior is enabled by this phase.


#### Phase D.3 Machine 2 verification (2026-11-08)

Machine 2 reported the following verification for the trusted-session authorization slice:

- `CouncilRealityInspectionRecoverySessionAuthorizer.test.ts`: 4 tests passed.
- `CouncilRealityInspectionFileRecoveryAuditStore.test.ts`: 4 tests passed.
- `CouncilRealityInspectionRecoveryAudit.test.ts`: 5 tests passed.
- Total: 3 test files, 13 tests passed (4.22s).
- `npm run build`: TypeScript project build and Vite production build passed; 1,155 modules transformed; build completed in 862ms.
- Existing non-fatal Vite warning remains: `extends-GBC1XgHW.js` is 876.88 kB, above the 500 kB chunk warning threshold (gzip 232.67 kB).

This verifies the capability type, session-authorizer logic, audit service fixtures, and existing file audit store tests. It does **not** verify a concrete server-side session resolver, real cookie/session binding, an HTTP recovery endpoint, or production capability issuance. Those remain Phase D.4 prerequisites.


### Phase D.4 — server-side recovery session primitives and HTTP review handler (2026-11-08)

Implemented the next server-side boundary without pretending the browser session manager is a server authentication system:

- Repository inspection confirmed `SessionManager` is a process-local in-memory map used by `AuthenticationSessionBinding`; it does not issue an HTTP bearer cookie and is not a trusted server-side resolver for incoming requests.
- Added `CouncilRealityInspectionRecoveryServerSessionRegistry`. It issues random 256-bit opaque credentials only from a caller-supplied trusted server-authenticated context that is already VALID, verified Founder, AUTHENTICATED, ACTIVE, recently active, and explicitly carries `REALITY_OPERATION_RECOVERY_REVIEW`. It stores only SHA-256 credential digests, supports idle expiry and explicit revocation, returns cloned context snapshots, and never accepts identity claims from request JSON.
- Added `CouncilRealityInspectionRecoveryHttpHandler`. It requires POST, an exact configured origin, same-origin Fetch Metadata when supplied, a single `__Host-mysticos_recovery_session` cookie containing a 256-bit hex credential, JSON content type, and a body capped at 8 KiB. The body schema allows only `operationId`, `decision`, and `reason`; unknown fields such as `operatorId` are rejected. Operator identity is derived from the server-side session. Responses are no-store and never return the credential.
- The handler only appends an audit decision. It does not read or mutate the idempotency operation state and cannot reset, replay, delete, or recapture an operation.
- Added tests for credential issuance, capability gating, revocation, idle expiry, defensive context copies, same-origin HTTP review, missing/revoked session, cross-origin requests, caller-supplied identity rejection, non-POST and cross-site metadata.
- Fixed the audit store read/write race: `getLatestEventHash()` now takes the same exclusive lock as append and verifies a consistent log snapshot. Append still uses chain-head compare-and-swap, so a competing review based on a stale head fails closed and must be retried.

**Deployment boundary remains intentionally closed:** the new registry is process-local and invalidates all sessions on process restart. It is not wired to Vite or any HTTP route. The existing Founder authentication runtime is client-side and its current activation policy grants only `EVIDENCE_READ`; there is no server-side Founder authentication assertion/session issuer in the inspected paths. Consequently no code currently calls `issueFromTrustedAuthentication` in production, no recovery cookie is minted, and the HTTP handler is not mounted. A trusted server authentication issuer and an explicit capability-grant policy must be integrated before exposing this endpoint. Multi-process deployment requires a shared/durable server-side session registry. Do not use the browser `SessionManager` or `SecurityContextManager` as a substitute.

#### Phase D.4 implementation notes

- Added cookie-header helpers for the `__Host-mysticos_recovery_session` cookie: `Path=/; HttpOnly; Secure; SameSite=Strict`, no Domain attribute, and Max-Age aligned to the configured idle window; also added a matching clear-cookie header.
- Oversized HTTP request bodies are fully drained before rejection so an unconsumed request stream is not left on the connection.
- New files:
  - `CouncilRealityInspectionRecoveryServerSessionRegistry.ts`
  - `CouncilRealityInspectionRecoveryHttpHandler.ts`
  - `CouncilRealityInspectionRecoveryServerSessionRegistry.test.ts`
  - `CouncilRealityInspectionRecoveryHttpHandler.test.ts`

These are implementation artifacts only. No route has been mounted and no cookie is issued until a real server-side authentication verifier is integrated. The registry's `issueFromTrustedAuthentication` method is an internal trust boundary: callers must pass a context created by server-side verification, not a browser-supplied or request-deserialized object.

#### Additional authentication-source audit

Further inspection found `ProductionFounderAuthenticationSource` and `FounderCredentialAuthenticationAuthority`. These are authentication-source contracts used by the application runtime, but they do not provide a server-side HTTP session issuer or resolver. The inspected `FounderCredentialAuthenticationAuthority` compares a custom 32-bit rolling string hash rather than a password-hashing/KDF construction; it must not be repurposed as the verifier for a privileged recovery HTTP endpoint. The local bootstrap source is explicitly development authentication. A separate server-side verifier with an appropriate credential-verification design is required before session issuance can be wired.


#### Phase D.4 Machine 2 verification (2026-11-08)

User-reported verification on Machine 2:

- Focused Reality Inspection recovery suite: **5 test files passed, 22 tests passed** (Vitest duration 7.18s).
- Covered `CouncilRealityInspectionRecoveryHttpHandler`, `CouncilRealityInspectionRecoveryServerSessionRegistry`, `CouncilRealityInspectionFileRecoveryAuditStore`, `CouncilRealityInspectionRecoveryAudit`, and `CouncilRealityInspectionRecoverySessionAuthorizer`.
- `npm run build`: **PASS** — `tsc -b` and Vite production build completed; 1,155 modules transformed; build completed in 781ms.
- Existing non-fatal Vite chunk-size warning remains: `extends-GBC1XgHW.js` is 876.88 kB after minification (gzip 232.67 kB), above the 500 kB warning threshold.

This is user-reported Machine 2 evidence for the five focused test files and the production build. It does **not** change the Phase D.4 deployment boundary: the registry remains process-local, no recovery route is mounted, no production cookie is issued, and no server-side Founder verifier or explicit recovery-capability issuance policy is integrated. Production activation remains blocked on those prerequisites.


### Phase D.5 — server-only Founder secret verifier primitive (2026-11-08)

Repository inspection confirmed that the current application bootstrap uses `LocalFounderAuthenticationSource`, while `FounderCredentialProvisioning` is instance-scoped and in-memory. The legacy `FounderCredentialAuthenticationAuthority` uses a custom 32-bit rolling hash and is not suitable for privileged server authentication. The browser application has no server-side credential repository or production Founder session issuer.

Added a standalone Node-only primitive at `tools/founder-auth-server/FounderSecretVerifier.ts`:

- Uses asynchronous Node `scrypt` with fixed, versioned parameters (N=32768, r=8, p=1), a fresh 16-byte random salt, and a 64-byte derived key.
- Encodes the algorithm and parameters in the verifier string so unsupported/legacy formats fail closed.
- Compares equal-length derived keys with `timingSafeEqual`.
- Enforces 12–1024 UTF-8 byte secret length and rejects malformed verifier encodings.
- Does not persist or log plaintext secrets.
- Located outside `src/`; it must never be imported by browser code or a Vite client entry point.

Added `FounderSecretVerifier.test.ts` for correct/incorrect secret, per-record salt uniqueness, malformed/legacy verifier rejection, length bounds, and plaintext non-disclosure.

**Critical integration boundary:** this is only a server-side cryptographic primitive, not a complete authentication service. It is not wired to credential provisioning, a durable credential repository, an HTTP login route, rate limiting/lockout, device binding, MFA, or recovery session issuance. The current legacy `FounderCredential.secretHash` format is incompatible and must not be silently interpreted as a scrypt verifier. The existing client bootstrap still uses the local development authentication source. Do not issue recovery cookies or grant `REALITY_OPERATION_RECOVERY_REVIEW` based on this primitive alone.

The new test file and verifier have been committed but have **not yet been run on Machine 2**. Build/test evidence is pending.

#### Phase D.5 Machine 2 verification (2026-11-08)

User-reported Machine 2 verification for the server-only secret verifier:

- `tools/founder-auth-server/FounderSecretVerifier.test.ts`: **1 test file, 11 tests passed** (test duration 651ms; Vitest total 2.25s).
- `npm run build`: **PASS** — `tsc -b` and Vite production build completed; 1,155 modules transformed; build completed in 937ms.
- Existing non-fatal Vite chunk warning remains: `extends-GBC1XgHW.js` is 876.88 kB after minification (gzip 232.67 kB).

This verifies only the D.5.1 verifier primitive. The D.5.2 file-backed credential store below was added after this verification and is not covered by that test/build evidence.

### Phase D.5.2 — create-once server-side Founder credential store (2026-11-08)

Added `tools/founder-auth-server/FileFounderCredentialStore.ts` and focused tests:

- Uses a configured absolute path outside `src/`; creates a private directory (0700) and credential file (0600) where POSIX permission semantics are available. Existing directories/files with broader permissions fail closed.
- Persists a versioned, exact-schema record containing Founder ID, device fingerprint, creation timestamp, and a validated scrypt verifier. Unknown fields, malformed JSON, unsupported/legacy verifier formats, and non-regular credential files are rejected.
- Provisioning is create-once. It obtains an exclusive `wx` lock, writes and fsyncs a unique temporary file, then uses an atomic hard-link create so an existing target cannot be replaced. The containing directory is fsynced on non-Windows hosts.
- A pre-existing lock fails closed. There is deliberately no stale-lock auto-recovery; an operator must inspect the host and confirm no writer is active before resolving one.
- Reads use a no-follow open flag where supported and validate the opened file and record before returning a defensive copy.
- The store has no update, delete, credential rotation, login, session issuance, or recovery-capability grant method.

**Security and deployment limits:** this is a single-host filesystem primitive, not a distributed credential database. The configured parent path remains an operator-controlled trust boundary. Windows does not provide the same POSIX mode-bit guarantees, and this implementation skips directory fsync there; production deployments requiring strict permission and durability guarantees should use a supported POSIX host or a separately reviewed secret-manager adapter. The store does not decide who is allowed to provision a Founder credential; a trusted out-of-band provisioning authority remains required. It is not wired into `FounderCredentialAuthenticationAuthority`, browser bootstrap, Vite middleware, or the recovery session registry. The legacy `FounderCredential.secretHash` remains unchanged and is never migrated implicitly.

Added tests for absent records, persistence without plaintext, create-only behavior, concurrent provisioning, stale-lock denial, malformed JSON/schema, legacy hash rejection, symlink denial where supported, private directory permissions, and absolute-path validation.

#### Phase D.5.2 Machine 2 verification (2026-11-08)

User-reported Machine 2 verification:

- `FounderSecretVerifier.test.ts` and `FileFounderCredentialStore.test.ts`: **2 test files passed; 20 tests passed, 2 skipped** (Vitest duration 4.20s). The two skipped tests are platform-gated POSIX symlink/permission checks and were not exercised on Windows.
- `npm run build`: **PASS** — `tsc -b` and Vite production build completed; 1,155 modules transformed; build completed in 786ms.
- Existing non-fatal Vite chunk-size advisory remains: `extends-GBC1XgHW.js` is 876.88 kB after minification (gzip 232.67 kB), above the 500 kB warning threshold.

This verifies the D.5.2 store and verifier tests/build on the user's Windows Machine 2 environment. It does not verify POSIX symlink or permission enforcement, nor does it establish a trusted provisioning authority, login/session issuance, rate limiting, or recovery-capability grant. D.5.2 remains a single-host storage primitive and is not production authentication.

**Next gate:** define and review a trusted out-of-band Founder provisioning authority before any endpoint or runtime path can call `provision()`. Do not expose provisioning over unauthenticated HTTP and do not grant `REALITY_OPERATION_RECOVERY_REVIEW` as a side effect of credential creation.


### Phase D.5.3 — offline Founder credential provisioning boundary (2026-11-08)

The provisioning trust decision is to rely on controlled operating-system access to the single host that holds the credential store. Provisioning is an offline operator action, not an HTTP capability.

Implemented on `fix/council-work-durable-intent-queue`:

- Added `tools/founder-auth-server/provision-founder.ts` and the `npm run founder:provision` command.
- The CLI requires an interactive TTY, accepts no command-line arguments, and reads the Founder secret twice in raw terminal mode without echo. It rejects non-TTY input, cancellation, invalid UTF-8, oversized secrets, and mismatched confirmation.
- The secret is not accepted through argv or environment variables. It is passed to the scrypt verifier only after confirmation; the persisted record contains only the verifier.
- The credential file path must be explicitly configured through `MYSTICOS_FOUNDER_CREDENTIAL_FILE` as an absolute path. There is no implicit default path.
- Founder ID and device fingerprint are entered interactively and validated. The create-once store remains the final authority against replacement and concurrent provisioning.
- After writing, the CLI reloads the record and checks that the expected Founder ID is present. It does not print the verifier or secret.
- Provisioning does not issue a login session, mint a cookie, grant `REALITY_OPERATION_RECOVERY_REVIEW`, or mount an HTTP endpoint.

**Trust assumption and operational control:** anyone who can execute the CLI under the authorized OS account and write to the configured credential directory can attempt the one-time provisioning. Host account access, filesystem ACLs, executable/repository integrity, and the configured parent path must therefore be controlled by the operator. This is not remote identity proof and does not protect against compromise of that OS account or host. The current file store's documented Windows permission limitations still apply.

#### Phase D.5.3 Machine 2 verification (2026-11-08)

User-reported Machine 2 verification:

- `FounderProvisioningPolicy.test.ts`, `FounderSecretVerifier.test.ts`, and `FileFounderCredentialStore.test.ts`: **3 test files passed; 27 tests passed, 2 skipped** (Vitest duration 4.77s). The two skipped tests remain platform-gated POSIX checks and were not exercised on Windows.
- `npm run build`: **PASS** — `tsc -b` and Vite production build completed; 1,155 modules transformed; build completed in 868ms.
- Existing non-fatal Vite chunk-size advisory remains: `extends-GBC1XgHW.js` is 876.88 kB after minification (gzip 232.67 kB), above the 500 kB warning threshold.

D.5.3 policy/store/verifier tests and type/build verification have passed on the user's Windows Machine 2. The CLI's interactive TTY behavior has **not** yet been exercised end-to-end; no real Founder credential has been provisioned. The two POSIX-only store tests were skipped on Windows.

The provisioning CLI remains an offline operator tool, not production login. Host account access, filesystem ACLs, executable/repository integrity, and the configured parent path remain operator-controlled trust assumptions. A later server-side login/session integration must independently authenticate the stored Founder credential, apply rate limiting, and issue narrowly scoped sessions; recovery-review capability issuance remains a separate explicit authorization decision. A later server-side login/session integration must independently authenticate the stored Founder credential, apply rate limiting, and issue narrowly scoped sessions; recovery-review capability issuance remains a separate explicit authorization decision.


### Phase D.5.4 — server-side Founder credential authentication primitive (2026-11-08)

Implemented on `fix/council-work-durable-intent-queue`:

- `FounderCredentialAuthenticator.ts` loads the single provisioned credential and verifies the supplied secret with the existing async scrypt verifier.
- If no credential exists, it performs dummy scrypt verification and returns the same boolean failure result rather than exposing an immediate empty-store distinction.
- `FounderAuthenticationRateLimiter.ts` applies a bounded process-local attempt budget (default: five attempts per 15-minute window, followed by a 15-minute block; at most 1,024 tracked source keys).
- Attempt capacity is reserved synchronously before asynchronous scrypt work, preventing concurrent requests from passing a check-then-record race.
- Source keys must be bounded trusted transport identifiers. The authenticator does not accept a Founder ID, remote address, or authorization claims from request JSON.
- Successful authentication clears that source key's bucket.
- The authenticator returns only a boolean. It does not issue sessions, cookies, identity contexts, or `REALITY_OPERATION_RECOVERY_REVIEW`.

**Explicit limitations:** the limiter is process-local, resets on process restart, and is not suitable as a distributed or multi-worker control. The future HTTP host must derive source keys from trusted transport metadata, correctly handle reverse-proxy trust, impose request/body limits, and avoid logging secrets. A production deployment with multiple workers requires a shared atomic limiter or a single-process enforced host. No production login route is mounted by this phase.

#### Phase D.5.4 Machine 2 verification (2026-11-08)

User-reported Machine 2 verification:

- Five Founder auth test files passed: `FounderCredentialAuthenticator.test.ts` (5), `FounderAuthenticationRateLimiter.test.ts` (5), `FounderSecretVerifier.test.ts` (11), `FounderProvisioningPolicy.test.ts` (7), and `FileFounderCredentialStore.test.ts` (11 with 2 platform-gated skips).
- Total: **5 test files passed; 37 tests passed, 2 skipped** (Vitest duration 8.53s). The skipped tests are POSIX-only store checks and were not exercised on Windows.
- `npm run build`: **PASS** — `tsc -b` and Vite production build completed; 1,155 modules transformed; build completed in 768ms.
- Existing non-fatal Vite chunk-size advisory remains: `extends-GBC1XgHW.js` is 876.88 kB after minification (gzip 232.67 kB), above the 500 kB warning threshold.

This confirms the D.5.4 authentication primitive and its focused test suite compile and pass on the user's Windows Machine 2. It does not validate production transport/source-key derivation, process restart behavior, multiple workers, or a production login route. No credential was provisioned and no login endpoint was exposed.

D.5.4 remains a process-local authentication primitive only. Production login still requires a reviewed server host/transport, trusted proxy policy, durable/shared rate limiting or enforced single-process deployment, request and logging controls, session issuance/rotation/revocation, and a separately reviewed authorization policy for recovery capability issuance.



### Phase D.5.6 — production host boundary investigation (2026-11-08)

**Finding: no general-purpose production HTTP host is currently defined for Command Center.**

Repository inspection on `fix/council-work-durable-intent-queue` found:

- `package.json` defines Vite development and preview scripts, but no production Node application-server start script or Express/Fastify dependency.
- `vite.config.ts` registers the Council Reality Inspection handler through `configureServer`; this is a Vite development-server integration and is not a production host.
- The existing Reality Proof Council bridge demonstrates the repository's established standalone Node-process pattern: a dedicated `tools/.../start.ts` process binds to loopback and an external application reverse proxy forwards an exact path to it.
- Its deployment document explicitly requires the external reverse proxy to enforce authenticated session/founder authorization; Origin allowlisting alone is not authentication.

**Decision for Founder authentication integration:**

1. Do not attach Founder login routes to Vite `configureServer`, `vite preview`, or browser application code.
2. Reuse the standalone Node service pattern for a dedicated Founder-auth HTTP process, bound to loopback by default. The service must fail startup if required security configuration is absent or invalid.
3. Expose only narrowly defined login, session-resolution, and logout operations through an external reverse proxy. The proxy must route exact paths, enforce TLS, and be the only network path to the loopback listener.
4. The host must validate exact allowed Origin and Fetch Metadata for browser mutations, enforce strict request/body limits, reject unexpected fields and methods, return no-store responses, and never log secrets or bearer credentials.
5. Issue the session credential only in a `Secure; HttpOnly; SameSite=Strict; Path=/` cookie with no Domain attribute. Do not return the bearer token in JSON, URL, or logs. Login and logout must have explicit CSRF/origin protections.
6. Derive rate-limit source keys only from the direct peer address or from forwarding metadata supplied by a specifically trusted reverse proxy. Never trust arbitrary `X-Forwarded-For` or client-supplied source identifiers. Deployment must document the proxy trust boundary.
7. Keep the service single-process until the limiter and session store are replaced by shared atomic/durable implementations. Process restart intentionally invalidates sessions; multiple workers are not supported by the current in-memory services.
8. Successful Founder authentication grants an authenticated Founder session only. It must not mint `REALITY_OPERATION_RECOVERY_REVIEW`; that capability remains a separate, explicit authorization workflow.

**Current status:** architecture investigation only. No production host, proxy, endpoint, cookie, or credential has been provisioned. No route is mounted. Before implementation, the deployment owner must confirm the reverse-proxy product/topology, trusted proxy address(es), public application origin(s), TLS termination, and single-process service lifecycle. The host implementation will then be built and tested against those explicit deployment inputs rather than guessed infrastructure.

### Phase D.5.5 — server-side Founder authentication session primitive (implementation pending Machine 2 verification)

Implemented on `fix/council-work-durable-intent-queue`:

- `FounderAuthenticationSessionService.ts` composes the existing credential authenticator with the trusted file credential store. It issues a session only after password verification succeeds and a second server-side credential-store read returns a valid Founder ID.
- Session credentials are 256-bit random bearer tokens. The process stores only SHA-256 digests, not raw bearer tokens.
- Session metadata contains Founder ID, random session ID, authentication time, and last-active time. It deliberately contains no `SecurityContext`, authorization capability, or recovery-review grant.
- Idle expiry defaults to 15 minutes; absolute lifetime defaults to 8 hours. Both are enforced on resolution. The active session table is bounded (default 128); expired sessions are pruned before issuance.
- Explicit revocation is supported. Process restart invalidates all sessions.
- No HTTP endpoint, cookie, browser integration, durable session storage, recovery capability, or production host wiring is added.

Tests added in `FounderAuthenticationSessionService.test.ts` cover successful/failed login, no capability leakage, credential disappearance before issuance, idle and absolute expiry, revocation, malformed tokens, bounded capacity/pruning, and invalid configuration.

**Limitations:** this is a process-local primitive, not a production session deployment. It does not provide CSRF/origin protection, cookie transport, session rotation, distributed revocation, or multi-worker consistency. The caller must supply a source key derived from trusted server transport metadata. Production integration remains blocked until a real server host and its deployment topology are selected and reviewed. D.5.5 Machine 2 verification is pending.

#### Phase D.5.5 Machine 2 verification (2026-11-08)

User-reported Machine 2 verification:

- Six Founder auth test files passed, including `FounderAuthenticationSessionService.test.ts` (8 tests), `FounderCredentialAuthenticator.test.ts` (5), `FounderAuthenticationRateLimiter.test.ts` (5), `FounderSecretVerifier.test.ts` (11), `FounderProvisioningPolicy.test.ts` (7), and `FileFounderCredentialStore.test.ts` (11 with 2 platform-gated skips).
- Total: **6 test files passed; 45 tests passed, 2 skipped** (Vitest duration 11.22s). The skipped tests are POSIX-only store checks and were not exercised on Windows.
- `npm run build`: **PASS** — `tsc -b` and Vite production build completed; 1,155 modules transformed; build completed in 768ms.
- Existing non-fatal Vite chunk-size advisory remains: `extends-GBC1XgHW.js` is 876.88 kB after minification (gzip 232.67 kB), above the 500 kB warning threshold.

This confirms the D.5.5 session primitive and focused Founder auth suite compile and pass on the user's Windows Machine 2. It does not validate HTTP transport, cookie security, CSRF/origin handling, persistent or distributed sessions, multi-worker consistency, or production host wiring. No real credential was provisioned and no login endpoint was exposed.



### Phase D.5.7 — reverse-proxy-bound Founder authentication HTTP service (implementation pending Machine 2 verification)

Implemented on `fix/council-work-durable-intent-queue`:

- `FounderAuthenticationHttpHandler.ts` defines exact login, session lookup, and logout routes. All operations require an exact allowlisted Origin; browser Fetch Metadata, when present, must say `same-origin`.
- The handler authorizes the direct TCP socket peer against an explicit trusted-proxy IP allowlist. It ignores `X-Forwarded-For` and every other forwarded identity header. The trusted source key passed to the authenticator is the normalized direct peer IP.
- Login accepts only a JSON object containing exactly one `secret` field, with a 2 KiB request limit and bounded secret length. Authentication failure does not disclose whether a credential exists.
- Session lookup is POST (not GET), requires the same Origin policy, and resolves the opaque token only from the cookie. The response excludes the internal session ID and bearer token.
- Login sets a host-only `__Host-` cookie with `Path=/; HttpOnly; Secure; SameSite=Strict`. Logout revokes the session and clears the cookie. Responses are no-store and include nosniff/referrer protections.
- `start.ts` composes the existing file credential store, authenticator, process-local rate limiter, session service, and handler. It binds only to `127.0.0.1`; the public listener must be an independently configured reverse proxy. Startup requires an absolute credential path, exact HTTPS origin allowlist, and explicit normalized trusted proxy IP addresses.
- Added `npm run founder:auth-server` as an explicit operator start command. It is not wired into Vite, application boot, or production deployment automation.
- Added handler tests covering trusted peer enforcement, forwarded-header spoofing resistance, cookie attributes, Origin/Fetch Metadata rejection, strict body shape, invalid secret bounds, session lookup, logout revocation, route/method handling, and required configuration.

**Known limitations and deployment gates:**

- The rate limiter sees the direct proxy peer address, not end-user addresses. With one reverse proxy, all clients share one source bucket; this is intentionally conservative and may cause shared throttling. Do not change this to trust forwarded addresses until the exact proxy product/configuration is reviewed and it is proven to strip client-supplied forwarding headers and write its own.
- Sessions and rate-limit state are process-local and disappear on restart. Multiple workers or replicas are unsupported.
- The handler requires exact Origin on session lookup as well as login/logout. Browser clients must call the session route with same-origin POST and credentials included.
- The service is not yet deployed, the external proxy is not configured or verified, and no real Founder credential has been provisioned. The start command must not be run against a public interface. Recovery capability issuance remains absent.

**Verification pending:** run `FounderAuthenticationHttpHandler.test.ts`, the complete Founder auth test set, and `npm run build` on Machine 2. Do not provision a credential or expose the listener publicly.


#### Phase D.5.7 Machine 2 verification (2026-11-08)

User-reported verification from Windows Machine 2:

- `FounderAuthenticationHttpHandler.test.ts`: **9/9 passed**. Covered trusted socket peer enforcement, rejection of untrusted peer, ignoring spoofed `X-Forwarded-For`, Secure/HttpOnly/SameSite=Strict host-only cookie attributes, disallowed Origin and cross-site Fetch Metadata, strict login body shape and size/secret bounds, cookie-based session lookup without leaking internal session ID, logout revocation/cookie clearing, and unknown route/wrong method rejection.
- Complete focused Founder auth suite: **7 files passed; 54 tests passed, 2 skipped** (Vitest duration 11.83s). The 2 skipped tests remain platform-gated POSIX filesystem-permission checks on Windows.
- `npm run build`: **PASS** — `tsc -b` and Vite production build completed; 1,155 modules transformed; build completed in 811ms.
- Existing non-fatal Vite chunk-size advisory remains: `extends-GBC1XgHW.js` is 876.88 kB after minification (gzip 232.67 kB), above the 500 kB warning threshold.

D.5.7 is verified for the tested handler behavior and TypeScript/Vite build on Machine 2. This is not a production deployment verification: the standalone service was not started, reverse proxy topology and forwarding behavior remain unverified, no real Founder credential was provisioned, and no recovery capability was issued. The two Windows-skipped POSIX permission tests remain unverified on a POSIX host.


### Phase D.5.8 — host configuration and resource-boundary hardening (implementation pending Machine 2 verification)

Implemented on `fix/council-work-durable-intent-queue`:

- Added pure `FounderAuthenticationHostPolicy.ts` parsers for exact HTTPS Origin allowlists, explicit IP-literal trusted proxy addresses, and decimal TCP port values. Empty entries, paths/query/fragments, non-HTTPS origins, hostnames/CIDRs, IPv4-mapped IPv6 proxy values, malformed ports, and out-of-range ports fail closed.
- The bind host is a fixed `127.0.0.1` constant; it is not configurable through environment variables.
- Refactored `start.ts` to consume the policy parsers once before creating/listening on the service. Startup logging uses the validated configuration snapshot.
- Added policy tests for valid and invalid Origin, proxy address, and port configurations.
- Session lookup and logout now reject request bodies; only login consumes a bounded JSON body. This avoids silently accepting unused payloads on state/session endpoints.
- The standalone Node server now bounds headers timeout (10s), request timeout (15s), keep-alive timeout (5s), header count (64), and concurrent connections (64).

**Verification pending:** run `FounderAuthenticationHostPolicy.test.ts`, `FounderAuthenticationHttpHandler.test.ts`, the complete Founder auth suite, and `npm run build` on Machine 2. Do not start the service or provision credentials.

#### Phase D.5.8 Machine 2 verification (2026-11-08)

User-reported verification from Windows Machine 2:

- Focused host-policy and HTTP-handler tests: **2 files passed; 44 tests passed** (`FounderAuthenticationHostPolicy.test.ts`: 34; `FounderAuthenticationHttpHandler.test.ts`: 10).
- Complete Founder auth server suite: **8 files passed; 89 tests passed, 2 skipped** (Vitest duration 13.27s). The two skipped tests remain platform-gated POSIX filesystem-permission checks and were not exercised on Windows.
- `npm run build`: **PASS** — `tsc -b` and Vite production build completed; 1,155 modules transformed; build completed in 773ms.
- Existing non-fatal Vite chunk-size advisory remains: `extends-GBC1XgHW.js` is 876.88 kB after minification (gzip 232.67 kB), above the 500 kB warning threshold.

D.5.8 host policy, request-body rejection, resource caps, focused Founder auth suite, and TypeScript/Vite build are verified on Machine 2. This is not a production deployment verification: the standalone service was not started, the reverse proxy remains unconfigured/unverified, no real Founder credential was provisioned, and no recovery capability was issued. POSIX-only filesystem permission checks remain unverified on a POSIX host.

### Phase D.5.9 — strict request-target and streaming-body hardening (implementation pending Machine 2 verification)

Implemented on `fix/council-work-durable-intent-queue`:

- The Founder auth handler now accepts only exact origin-form request targets matching one of the three configured routes. Absolute-form targets, authority-form/non-origin targets, network-path targets, and backslash-containing targets fail before route matching; query strings, fragments, encoded aliases, and path-normalization variants cannot resolve to an auth route.
- The login JSON reader now continues consuming a chunked request after crossing the 2 KiB cap while discarding all buffered chunks. It returns an invalid-body result after the stream ends, keeping retained body memory bounded instead of returning early with a partially consumed request.
- Added handler regressions for an absolute-form login request target and a chunked login body exceeding the byte limit. Both assert rejection and prove the session/authentication boundary is not invoked.

**Verification pending:** run the focused HTTP handler tests, the complete Founder auth server suite, and `npm run build` on Machine 2. Do not start the service or provision credentials.

#### Phase D.5.9 Machine 2 verification (2026-11-08)

User-reported Windows Machine 2 evidence:

- Focused `FounderAuthenticationHttpHandler.test.ts`: **12/12 passed**.
- Complete Founder auth server suite: **8 files passed; 91 passed, 2 skipped** (93 total).
- `npm run build`: **PASS** — `tsc -b` and Vite production build completed; 1,155 modules transformed; Vite reported `built in 863ms`.
- The existing non-fatal Vite chunk-size warning remains: `extends-GBC1XgHW.js` is 876.88 kB minified (gzip 232.67 kB), above the 500 kB advisory threshold. PowerShell surfaced stderr as `NativeCommandError` for the warning, but the build output explicitly reports success.
- Two platform-gated POSIX filesystem-permission tests remain skipped on Windows and have not been verified on a POSIX host.

D.5.9 strict request-target rejection, chunked-body byte-limit rejection, full Founder auth server tests, and TypeScript/Vite build are verified on Machine 2. This does not constitute production deployment verification. The standalone service was not started; no reverse proxy was configured or verified; no real Founder credential was provisioned; and no recovery capability was issued.

### Phase D.5.10 — session lifecycle and concurrency hardening (verified on Machine 2, 2026-11-08)

Implemented on `fix/council-work-durable-intent-queue`:

- Session time reads now fail closed when the injected clock throws or returns a non-finite/negative value. Login does not issue a token under an invalid clock; session resolution returns unauthenticated rather than extending a session.
- Idle and absolute lifetime limits now expire at the exact configured boundary (`elapsed >= limit`), avoiding an extra clock tick of validity.
- Expiry evaluation is centralized so resolution and capacity-pruning use the same rollback, idle-expiry, and absolute-expiry rules.
- The active-session capacity check and insertion are explicitly kept in one synchronous, no-`await` critical section after asynchronous credential verification and record reload. In the single-process Node event loop this prevents concurrent login continuations from exceeding the configured in-memory capacity.
- Added tests for exact idle expiry, exact absolute lifetime expiry despite activity, invalid-clock fail-closed behavior and recovery, and concurrent login issuance at a two-session capacity.

**Verification pending:** run `FounderAuthenticationSessionService.test.ts`, the complete Founder auth server suite, and `npm run build` on Machine 2. Do not start the service or provision credentials.

**Scope limitation:** this hardening is for the existing single-process in-memory session service. It does not provide cross-process locking, shared session state, durable revocation, session rotation, or production deployment guarantees. No reverse proxy or production route is enabled; no real Founder credential is provisioned; no recovery capability is issued.


#### Phase D.5.10 Machine 2 verification (2026-11-08)

User-reported Windows Machine 2 evidence:

- Focused `FounderAuthenticationSessionService.test.ts`: **12/12 passed**.
- Complete Founder auth server suite: **8 files passed; 95 passed, 2 skipped** (97 total).
- `npm run build`: **PASS** — `tsc -b` and Vite production build completed; 1,155 modules transformed; Vite reported `built in 836ms`.
- Existing non-fatal Vite chunk-size advisory remains: `extends-GBC1XgHW.js` is 876.88 kB minified (gzip 232.67 kB), above the 500 kB warning threshold. PowerShell surfaced the stderr warning as `NativeCommandError`, but the build output explicitly reports success.
- Two platform-gated POSIX filesystem-permission tests remain skipped on Windows and have not been verified on a POSIX host.

D.5.10 session clock fail-closed behavior, exact idle/absolute expiry boundaries, shared expiry/pruning rules, concurrent issuance capacity bound, complete Founder auth suite, and TypeScript/Vite build are verified on Machine 2. This is not a production deployment verification. The standalone service was not started; no reverse proxy was configured or verified; no real Founder credential was provisioned; and no recovery capability was issued.

### Phase D.5.11 — credential-snapshot session binding and token lifecycle hardening (verified on Machine 2)

Implemented on `fix/council-work-durable-intent-queue`:

- `FounderCredentialAuthenticator.authenticateWithCredential()` now returns a defensive copy of the exact credential record whose scrypt verifier matched. The existing boolean `authenticate()` API remains available and delegates to this operation.
- Session login performs a second trusted-store read and compares the complete credential identity/version tuple (`schemaVersion`, `founderId`, `verifier`, `deviceFingerprint`, and `createdAt`) against the verified snapshot. If the credential disappears or is replaced during authentication, no session is issued.
- Added regression coverage for credential replacement between verification and session issuance, defensive snapshot semantics, unique independent bearer tokens, and irrevocable rejection of a token after revocation.
- Session tokens remain 256-bit random opaque values; only SHA-256 digests are retained in the process-local session map. Revoke deletes the digest entry, so the same token cannot resolve again in this process.

**Scope and limitations:** the current credential store is create-once and does not implement credential rotation. The new comparison is a fail-closed defense for a credential record changing between the two reads; it is not a cross-process transaction or a durable credential-version protocol. Session state and revocation remain process-local and are lost on restart. There is no token refresh/rotation endpoint, no multi-worker support, and no production deployment authorization.

**Machine 2 verification (2026-11-08):** `FounderAuthenticationSessionService.test.ts` passed 14/14; `FounderCredentialAuthenticator.test.ts` passed 6/6; complete `tools/founder-auth-server` suite passed 8 files, 98 tests passed and 2 skipped (POSIX permission checks skipped on Windows); `npm run build` passed (`tsc -b` and Vite production build, 1155 modules). The existing non-fatal Vite chunk-size warning remains for `extends-GBC1XgHW.js` (876.88 kB minified; 232.67 kB gzip). Machine 2 pull and rerun included the follow-up fix for the stale `credential` identifier in session issuance.

**Operational boundary unchanged:** tests and build only. The auth service was not started; no real Founder credential was provisioned; reverse proxy remains unconfigured/unverified; no recovery capability was granted.

### Phase D.5.12 — HTTP cookie fixation and logout replay regression coverage (verified on Machine 2, 2026-11-08)

Implemented on `fix/council-work-durable-intent-queue`:

- Extended the HTTP-handler test harness so a successful login issues a new opaque token instead of adopting an existing cookie value.
- Added a regression test that submits a caller-supplied pre-authentication session cookie during login and verifies the response replaces it with the newly issued token. The bearer token remains confined to the Set-Cookie header.
- Added an end-to-end handler test for logout followed by replay of the exact same cookie. Logout revokes the token; the subsequent session lookup must return `401` with `authenticated: false`.
- Added concurrent duplicate-logout coverage. Both requests clear the cookie and return the idempotent unauthenticated response; subsequent replay must remain rejected.

No production handler behavior was changed in this phase: the tests lock down the existing boundary and detect regressions. These are HTTP-handler integration tests using a controlled in-memory session double, not proof of browser cookie-jar behavior or reverse-proxy deployment behavior.

**Machine 2 verification (2026-11-08):** the complete `tools/founder-auth-server` suite passed **8/8 files; 101 tests passed, 2 skipped**. `FounderAuthenticationHttpHandler.test.ts` passed **15/15**, including the new pre-authentication-cookie replacement, logout replay rejection, and concurrent duplicate-logout cases. `npm run build` passed (`tsc -b` and Vite production build; 1,155 modules; built in 846ms). The existing non-fatal Vite chunk-size advisory remains for `extends-GBC1XgHW.js` (876.88 kB minified; 232.67 kB gzip). The two skipped tests are POSIX filesystem-permission checks not exercised on Windows.

**Operational boundary unchanged:** tests and build only. The auth service was not started; no real Founder credential was provisioned; reverse proxy remains unconfigured/unverified; no recovery capability was granted.

**Scope limitation:** no session rotation endpoint, persistent or distributed revocation, multi-worker support, browser automation, or production deployment is introduced. The existing process-local session service and deployment gates remain unchanged.

### Phase D.5.13 — live credential-binding invalidation and resolve/revoke race hardening (implementation pending Machine 2 verification)

Implemented on `fix/council-work-durable-intent-queue`:

- Each process-local session now retains a SHA-256 binding digest over the canonical credential tuple (`schemaVersion`, `founderId`, `verifier`, `deviceFingerprint`, `createdAt`). The password verifier itself is not copied into the session map.
- Session resolution is now asynchronous and reloads the trusted credential record before returning authenticated identity. Missing, replaced, or unreadable credential state fails closed and clears the entire in-process session table because this deployment model has exactly one provisioned Founder identity.
- The HTTP session endpoint awaits credential revalidation before returning identity.
- After the asynchronous credential-store read, resolution checks that the exact same session object remains in the map. If logout/revocation occurred while the read was pending, the in-flight resolution returns unauthenticated and cannot resurrect the session.
- Added regression tests for post-issuance credential replacement, credential disappearance, credential-store read failure, all-session invalidation, and logout/revoke racing an in-flight resolve.

**Important limits:** the credential store remains create-once; no credential-rotation workflow is added. The binding detects a changed current record when it is observed, but it is not a transactional credential-version protocol and cannot detect a record changed and restored between checks. Each session lookup now performs a credential-store read; this adds I/O to the authentication boundary and should be measured before high-volume deployment. Sessions remain process-local and disappear on restart; no shared revocation, multi-worker consistency, browser automation, reverse-proxy verification, or production deployment is introduced.

**Machine 2 verification: PASS.** `FounderAuthenticationSessionService.test.ts`: 18/18 passed; `FounderAuthenticationHttpHandler.test.ts`: 15/15 passed; complete `tools/founder-auth-server` suite: 8/8 files passed, 105 passed and 2 skipped (107 total); `npm run build`: PASS (`tsc -b && vite build`, 1,155 modules, 773 ms). The two skipped tests are the existing platform-specific filesystem permission checks. Vite emitted the existing non-fatal large-chunk warning for `extends-GBC1XgHW.js` (876.88 kB minified); build completed successfully. These are Machine 2 results supplied by the operator, not a production deployment test. Do not start the auth service, provision a real Founder credential, configure a reverse proxy, or grant recovery capability.

### Windows Machine 2 live Reality Inspection idempotency verification (2026-12-20)

This addendum records operational evidence for the existing CouncilRealityInspectionFileIdempotencyStore and Vite development middleware. It does not change the ADR's at-least-once Council Work queue semantics, promote the complete Council Work runtime to durable execution-state persistence, or establish a production deployment.

- The Windows parent PowerShell process loaded MYSTICOS_REALITY_IDEMPOTENCY_STORE_DIR and MYSTICOS_REALITY_IDEMPOTENCY_ENCRYPTION_KEY before npm run dev. The store directory was %LOCALAPPDATA%/MysticOS/council-reality-idempotency/records; the 32-byte encryption key remained in the existing local-only key file and was not recorded in repository content.
- The endpoint exercised was POST http://127.0.0.1:5174/__mysticos/council/reality-inspection with an empty JSON object and a fresh operation identity.
- First request: HTTP 200, X-Council-Operation-Mode: DURABLE_IDEMPOTENT, X-Council-Operation-Replayed: false, and exact operation-ID acknowledgement. An encrypted result record was created (1,867 bytes).
- Same-process replay: HTTP 200, DURABLE_IDEMPOTENT, Replayed: true, exact ID acknowledgement, and byte-for-byte identical serialized artifact with the same proofId.
- After stopping the integrated runtime process tree and confirming the monitored ports were free, the same encryption key and store directory were loaded into a new parent PowerShell process and the integrated runtime was started again. Replaying the same operation identity returned HTTP 200, DURABLE_IDEMPOTENT, Replayed: true, exact ID acknowledgement, artifact.valid=true, and a non-empty proofId.
- The existing encrypted record's SHA-256 hash and length were unchanged by the post-restart replay; it remained 1,867 bytes. No record, key, or SQLite database was reset or regenerated for this verification.

**Verification boundary:** this is same-host process-restart persistence for the configured filesystem adapter. It is not a multi-host/distributed guarantee; the Vite configureServer middleware remains development-only. Key rotation, backup/restore recovery, multi-host contention, and per-record NTFS ACL verification were not exercised. The Reality Proof verifier's SQLite nonce-restart behavior is a separate mechanism and is not proven by this idempotency result. Code tests/build were not run as part of this documentation-only update; the runtime evidence above is the operator-supplied live result.