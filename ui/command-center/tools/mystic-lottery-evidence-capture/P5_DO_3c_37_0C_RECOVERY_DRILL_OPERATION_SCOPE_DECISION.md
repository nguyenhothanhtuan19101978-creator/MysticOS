# P5.DO.3c.37.0-C — Recovery Drill Operation Scope Decision

**Status: APPROVED DECISION — IMPLEMENTATION NOT YET APPLIED**  
**Decision:** The archive recovery drill is a protected nested restore operation.  
**Approval:** Explicit user approval recorded in the conversation before this change.  
**Baseline main:** `9191f2f2cb1f8d8bae8d7ed13024dbdddc5e6116`  
**Reviewed source:** `LotteryEvidenceCaptureRecoveryDrill.ts`, blob `bebb038d8a33b4873a31a03aa55b03a37af0a9d1`  
**Reviewed participant manifest:** `LotteryEvidenceCaptureQuiescenceParticipants.ts`, blob `b0f0ca16be84070803fbcfabf2391ccd7ec1f000`  
**Coordinator API baseline:** `LotteryEvidenceCaptureQuiescenceCoordinator.ts`, blob `1976b7041e580d5a2650be114c149a29a53d7fa1`  
**Production:** **BLOCKED**

## 1. Approved policy

`runLotteryEvidenceCaptureRecoveryDrill()` remains available as a recovery-validation helper, but it is a **protected write operation**, not a read-only diagnostic.

The helper must execute under the code-owned `recovery.restore` operation policy. Within that operation, the complete destination mutation and verification lifetime is scoped as:
- `recovery.restore` — complete drill operation, from validation/preflight through source traversal, destination replay, exact-byte read-back, full destination-chain verification and result creation;
- `archive.restore` — complete destination archive restore boundary;
- `archive.append` — nested publisher writes for each replayed archive entry, authorized under the same parent operation lease.

The `archive.restore` participant remains active across the entire replay loop and final verification. It must not be released between individual destination append calls. Each nested `archive.append` call must reuse the same parent operation lease; it must not open an independent top-level lease or create a gap in freeze/drain accounting.

**Policy compatibility finding (resolved at design level by approved .37.0-E Option A; implementation pending):** the current code-owned operation policy for `recovery.restore` includes `recovery.restore`, `audit.restore`, and `archive.restore`, but does not include `archive.append`. The outer `recovery.orchestrator` policy also does not include `archive.append`. Under the current coordinator API, `runParticipant("archive.append", ...)` inside either parent would be rejected as an unauthorized nested participant. The approved nested-append contract therefore requires an additive operation-policy update to both `recovery.restore` and `recovery.orchestrator`. Although `archive.append` already exists in the participant allowlist (no new participant ID), the coordinator's manifest digest includes operation policies, so this changes the manifest digest. A preservation-safe schema/manifest compatibility migration must be designed and separately approved before runtime implementation. No digest or runtime change is made by this decision document.

The code-owned coordinator operation is fixed to `recovery.restore`. Callers cannot choose the operation kind or participant IDs.

## 2. Direct invocation and fail-closed behavior

A call without an available, valid coordinator context must not reach `destination.append()`, `destination.get()` for mutation-dependent verification, or any other destination write.

The approved implementation pattern is conceptually:

~~~text
coordinator.runOperation("recovery.restore", () =>
  coordinator.runParticipant("recovery.restore", () =>
    coordinator.runParticipant("archive.restore", async () => {
      validate source against independent anchor
      replay destination entries
        └─ destination.append() under nested archive.append
      exact-byte read-back for every entry
      verify complete destination chain and anchored head
      return verified drill result
    })
  )
)
~~~

When the drill is invoked while a compatible parent recovery operation is already active, `runOperation("recovery.restore")` must be nested through the coordinator's existing operation-context mechanism and reuse the parent lease. The parent policy must authorize the complete nested participant set. No second durable operation lease is created.

Wrong coordinator, wrong parent operation, missing participant permission, stale/released context, invalid freeze/admission state or manifest mismatch must fail closed before the first destination write.

The exact dependency injection shape (for example, a required coordinator field in the drill input or a composition-bound closure) must be chosen in .37.1/.37.2 from the actual coordinator wiring. This decision does not invent a coordinator method signature beyond the already-existing `runOperation`/`runParticipant` API.

## 3. Why this is required

The audited implementation reads and verifies a complete source chain, loops over every source record, and calls the supplied destination publisher's `append()`. It then reads each appended item back byte-for-byte and verifies the destination chain and anchored head. Although the helper is documented as a synthetic/local recovery drill, it mutates the caller-supplied destination.

The coordinator already defines:
- operation policy `recovery.restore`, allowing participants `recovery.restore`, `audit.restore`, and `archive.restore`;
- participant `archive.append`;
- operation nesting through `runOperation()`;
- participant nesting through `runParticipant()`.

No participant ID or manifest change is needed for this decision.

## 4. Required adversarial tests

The future integration tests must prove:

1. Calling the drill without coordinator admission rejects before the first destination append.
2. Calling under `recovery.restore` acquires exactly one top-level lease.
3. The complete replay, per-entry read-back and final chain verification remain within one `archive.restore` scope.
4. Every nested destination append uses `archive.append` under the same lease ID.
5. A compatible parent `recovery.orchestrator` operation permits the nested drill without creating a second lease.
6. An incompatible parent operation, wrong coordinator instance or missing `archive.restore` permission rejects before destination writes.
7. Freeze begins during a delayed append and cannot report drained until the append, read-back and final verification have settled.
8. Source verification failure, anchored-head mismatch or source read failure produces zero destination writes.
9. A destination append/read-back/chain failure propagates and preserves existing disposable-target semantics; the drill does not delete, repair, truncate or reuse a partial destination.
10. A rejected/failed drill does not falsely return a verified disposition.
11. Existing exact-byte and full-chain recovery-drill regression tests continue to pass.

Tests remain offline and synthetic, with temporary destinations and isolated coordinator databases. No production archive destination or live network is used.

## 5. Related archive entry points

This decision is intentionally specific to `runLotteryEvidenceCaptureRecoveryDrill()`.

The other archive paths retain these roles:
- `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.restoreCanonicalEntries()`: concrete `archive.restore` adapter method, nested beneath the complete `recovery.restore` helper when part of cross-store SQLite recovery.
- `archiveLotteryEvidenceCaptureAuditCheckpoint()`: complete `checkpoint.recovery` operation, with nested `archive.append` and full read/verify boundary.
- `appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry()`: low-level append helper guarded by `archive.append`; nested calls reuse the ambient lease.

## 6. Non-goals

This decision does not:
- change the recovery drill runtime now;
- remove or rename the helper;
- add a new participant ID; any required operation-policy/manifest-digest change remains blocked pending a preservation-safe migration design and separate approval;
- change archive schema, entries, audit records, immutable evidence or recovery candidates;
- make the synthetic drill a production recovery service;
- add live provider credentials, remote destinations, schedulers, routes or production composition;
- authorize restore into an active production archive;
- authorize production activation.

## 7. .37.0 disposition

This resolves the direct-operation policy for the archive recovery drill. The broader .37.0 audit remains open until the complete source-to-manifest coverage matrix and direct-entry/re-export review are checked and accepted.

No runtime implementation or test result is implied by this decision. .37.1 must not begin until .37.0 is closed. Production remains **BLOCKED**.
