# P5.DO.3c.37.0-E-B — Participant Manifest v2→v3 Migration Implementation Plan

**Status: APPROVED IMPLEMENTATION PLAN — IMPLEMENTATION COMPLETE; ACCEPTANCE EVIDENCE RECORDED BELOW**  
**Branch policy:** direct to `main`; one bounded implementation slice with exact-SHA review  
**Implementation approval:** “Phê duyệt triển khai manifest v2 → v3 theo kế hoạch .37.0-E-B.”  
**Reviewed main baseline:** `4c6e29fb7927e0f2d2d5f823415778202682f079`  
**Design authority:** .37.0-E Option A migration design; .37.0-E-A approval record; .35 coordinator storage-schema-v3 preservation migration  
**Scope:** participant-manifest compatibility migration only  
**Production:** **BLOCKED**

## 1. Purpose and authorization boundary

Implement the already approved Option A compatibility mechanism as a separate, explicit migration from participant-manifest schema v2 to v3. The migration changes only the coordinator state's `participant_manifest_digest`, and appends an immutable migration receipt in the same SQLite transaction.

The participant-manifest schema advances from v2 to v3. The independent coordinator SQLite storage schema remains v3.

This plan is intentionally narrower than the full .37.3 SQLite snapshot-restore operation boundary. It does not implement restore, change adapter behavior, or authorize a production composition.

**This document is a plan, not implementation authorization.** The prior .37.0-E-A record approves Option A as a design direction only. Runtime implementation may begin only after this plan receives separate explicit approval. Until then:
- do not change participant arrays, operation policies, digest constants or coordinator runtime;
- do not create the migration table or execute any migration;
- do not alter coordinator databases, leases, receipts, evidence, archives or recovery candidates;
- do not add `archive.append` to either recovery policy;
- do not bypass the manifest policy through a private append path;
- do not claim tests, formatting, TypeScript or production verification.

## 2. Exact baseline and current incompatibility

At the reviewed baseline:
- `LotteryEvidenceCaptureQuiescenceCoordinator.ts` declares storage `SCHEMA_VERSION = 3` and participant `PARTICIPANT_MANIFEST_SCHEMA_VERSION = 2`.
- `LotteryEvidenceCaptureQuiescenceParticipants.ts` has 29 participant IDs and eight operation policies.
- Neither `recovery.restore` nor `recovery.orchestrator` includes the existing `archive.append` participant.
- `manifestDigestForSchema(schemaVersion)` currently recomputes historical v1/v2 digests from the mutable current participant and operation arrays.
- Coordinator construction initializes/migrates storage schema and then rejects an existing state whose manifest digest differs from the current digest. Therefore changing the policy first would strand existing v2 databases and invalidate historical digest recomputation.
- The .35 storage-v3 migration already preserves the v2 manifest digest, mode, epoch, freeze identity, operation leases and .33 receipts. Its storage-schema migration must remain independent from the new manifest migration.

The source/API inventory milestone .37.0-G is recorded CLOSED in the current README as source/API inventory only. This does not imply runtime integration or production readiness.

## 3. Immutable manifest identities

Before changing the live participant arrays or policy, freeze three identities as immutable contract data:

| Manifest | Schema version | SHA-256 |
|---|---:|---|
| Historical v1 | 1 | `f558268df239b7e8b2f557fdcd7ab4d1bbc088b6cf4c38b5567df825aae9de92` |
| Historical v2 | 2 | `1ebf453066706558b0850a7ade2292df0ffe83b1ae1362b3016acf1aaac69617` |
| Target v3 | 3 | `c3713bb5a5f3d2c0d4d0f1c7c81ae1252b2c8768cb2f39ac44607f582e466fbb` |

The v3 value is the approved design's candidate digest, not yet runtime-verified. Before implementation acceptance:
1. Independently reconstruct the canonical JSON input for v1, v2 and v3 from the reviewed source policy.
2. Pin the exact canonical JSON bytes and SHA-256 values in tests; do not calculate expected legacy values by calling the production digest helper or reusing mutable current arrays.
3. Verify the v3 input changes only the participant-manifest schema version and adds the existing `archive.append` ID to `recovery.restore` and `recovery.orchestrator`. No participant ID is added or removed.
4. Make fresh coordinator databases initialize with the v3 digest only after the complete compatibility code and migration path are present.
5. Keep v1/v2 verification available as immutable historical contracts after current policies become v3.

If any independently computed digest differs from the values above, stop and reconcile the design record before changing runtime code. Do not silently replace a pinned digest.

## 4. Planned source-file scope

The implementation change must remain within the following bounded perimeter. Confirm exact symbols and imports again at the approved implementation SHA before editing.

| File | Planned responsibility |
|---|---|
| `LotteryEvidenceCaptureQuiescenceParticipants.ts` | Add existing `archive.append` to `recovery.restore` and `recovery.orchestrator`; retain all other participant/policy membership. |
| `LotteryEvidenceCaptureQuiescenceCoordinator.ts` | Set participant-manifest schema version to 3; replace mutable historical digest recomputation with frozen v1/v2 contract values and the canonical v3 digest; keep storage schema version 3 and constructor free of manifest migration side effects. |
| `LotteryEvidenceCaptureQuiescenceManifestMigration.ts` | New explicit migration API and transaction implementation, isolated from coordinator construction and adapter bootstrap. |
| `LotteryEvidenceCaptureQuiescenceCoordinator.test.ts` | Pin canonical v1/v2/v3 manifest representations/digests; preserve existing storage-v2→v3 migration behavior and its four-mode regression coverage. |
| `LotteryEvidenceCaptureQuiescenceManifestMigration.test.ts` | New synthetic SQLite suite for explicit v2→v3 migration, immutability, preservation, rejection and concurrency. |
| `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.test.ts` | Update the existing nested `recovery.restore` lease assertion to require the newly authorized `archive.append` participant; no provider runtime behavior change. |
| `README.md` | Document the migration API, operator preconditions, explicit invocation boundary and verified implementation status only after code and local gates are accepted. |

Do not broaden this slice into protected adapter constructor/mutator changes, a production composition root, service/routes/schedulers, Windows process fencing, evidence-store migrations, or snapshot restore. If source inspection reveals an unavoidable additional file, stop and amend this plan before editing it.

## 5. Explicit migration API and transaction contract

### 5.1 API shape

Add a dedicated exported function in the new migration module, provisionally:

```ts
migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3(options): ManifestMigrationResult
```

The exact TypeScript result/options types are finalized during implementation review. The API must:
- require an explicit existing coordinator database path;
- use bounded SQLite busy handling;
- reject missing, non-regular or symlink database paths and must not create a new coordinator database or parent directory;
- open the database directly for this one migration; it must not instantiate `LotteryEvidenceCaptureQuiescenceCoordinator`, because that constructor requires the current manifest and must not become a migration entry point;
- expose an explicit result distinguishing a newly committed migration from an already-completed exact migration;
- never acquire, create, release, repair or delete an operation lease.

No adapter or coordinator constructor may call this API implicitly. There is no automatic startup migration, retry-on-open migration, or fallback to a different manifest.

### 5.2 Transaction preconditions

Perform all checks and writes inside one bounded `BEGIN IMMEDIATE` transaction. Before any persistent write, require all of the following:

1. `PRAGMA integrity_check` returns exactly `ok`.
2. Exactly one coordinator singleton state row exists.
3. `schema_version = 3` (the storage schema); do not accept schema v1 or v2 here.
4. `participant_manifest_digest` equals the frozen historical v2 digest exactly.
5. `mode = 'OPEN'`.
6. The active operation lease table contains exactly zero rows.
7. Every active freeze identity field is NULL: `freeze_id`, `freeze_owner_instance_id`, `freeze_owner_host`, `freeze_owner_pid`, and `freeze_started_at`.
8. The .35 metadata singleton exists and contains a valid database UUID and a valid non-negative safe-integer `takeover_generation`.
9. Required .35 metadata, takeover challenge/receipt tables and append-only protections are present and structurally valid. Do not regenerate missing identity or repair missing schema as part of this migration.
10. No conflicting, duplicate, malformed or partial manifest-migration receipt state exists.

Do not accept FREEZING, FROZEN or RECOVERY_REQUIRED, even if the lease table is empty. Do not infer owner death, clear freeze identity, reconcile stale leases, or reopen a database.

### 5.3 Receipt and schema

Create one dedicated append-only table inside the same migration transaction, provisionally named `lottery_evidence_capture_quiescence_manifest_migration_receipts`. Final column names must be stable and explicitly tested. Each receipt must bind at minimum:
- receipt UUID;
- stable coordinator database UUID;
- fixed migration identifier (for example `participant-manifest-v2-to-v3`);
- old and new manifest schema versions;
- exact old and new manifest digests;
- observed coordinator epoch;
- canonical UTC migration timestamp.

Enforce uniqueness sufficient to permit at most one completed v2→v3 migration per database UUID and migration identifier. Add SQLite BEFORE UPDATE and BEFORE DELETE rejection triggers, matching the existing append-only receipt pattern.

Do not modify the .35 metadata row, database UUID, takeover generation, takeover challenge rows, takeover receipts, .33 owner-termination receipts or freeze receipts.

### 5.4 Atomic write order and compare-and-swap

Within the same `BEGIN IMMEDIATE` transaction:
1. Re-read and validate all preconditions under the write lock.
2. Insert the immutable receipt binding the exact database UUID, old/new manifest versions and digests, observed epoch, migration ID and timestamp.
3. Compare-and-swap only `participant_manifest_digest` on the singleton state row, with a WHERE clause that binds singleton ID, storage schema v3, OPEN mode, observed epoch, old v2 digest and all-null freeze identity.
4. Require exactly one updated row.
5. Commit the receipt and digest transition atomically.

The UPDATE must not change `mode`, `epoch`, `schema_version`, `last_error_code`, `updated_at`, freeze/owner/timestamp fields or any other state field. A failure at any stage rolls back the receipt, table/trigger DDL created by this transaction, and digest update.

The migration must not update operation-lease rows or any pre-existing receipt or metadata row.

### 5.5 Idempotency and ambiguous state

- If the state has the exact v3 digest and exactly one valid matching immutable migration receipt for the same database UUID, migration may return an explicit `already-applied` result without writing.
- If the state has v3 digest but no matching receipt, a mismatched receipt, duplicate receipt, or conflicting old/new versions, reject. Do not synthesize a receipt or repair the state.
- If the state has v2 digest but a receipt already exists, reject as partial/ambiguous and preserve the database byte-for-byte.
- Any digest other than the exact frozen v2 or the exact completed v3 state rejects.
- Concurrent migrators serialize through SQLite's write transaction. Exactly one may perform the transition; the other may return `already-applied` only after verifying the exact matching receipt and state. No second receipt or second digest transition is permitted.

## 6. Preservation invariants

For a successful migration, prove that the only pre-existing value changed is the singleton state's `participant_manifest_digest`. The only new persistent records/objects are the migration receipt table, its two immutability triggers, and exactly one migration receipt.

Preserve exactly:
- storage schema version 3;
- coordinator mode OPEN and epoch;
- freeze identity/owner fields (all NULL by precondition);
- last error and updated timestamp;
- zero active leases (no lease is created or removed);
- stable .35 database UUID and takeover-generation value;
- every .33 owner-termination receipt;
- every .35 challenge and takeover receipt row;
- existing freeze receipts and all existing triggers/indexes;
- every unrelated table, row and database identity.

On every rejected precondition, prove byte-for-byte database-file preservation where SQLite permits a stable closed-file comparison, and otherwise prove transaction-level row/schema equality plus unchanged file hash after all handles close. The test harness must close all SQLite handles before hashing.

Do not run this migration against a live, shared, production or evidence-bearing coordinator database during tests. Use temporary synthetic databases only.

## 7. Required regression matrix

All cases use isolated temporary SQLite files and synthetic rows.

### Success and reopen
- Valid storage-v3 + exact manifest-v2 + OPEN + zero leases + null freeze identity migrates once.
- Receipt binds correct database UUID, old/new versions and digests, epoch, migration identifier and canonical timestamp.
- State row differs only in manifest digest.
- All pre-existing lease/receipt/metadata/takeover rows remain exactly equal.
- Receipt UPDATE and DELETE are rejected.
- Reopening after migration with v3 accepts the exact new digest.
- Repeating migration returns `already-applied` only with the exact matching receipt and makes no writes.

### Fail-closed rejection and preservation
- Wrong/unknown manifest digest.
- SQLite integrity failure.
- Missing state row, duplicate singleton impossible-state fixture, missing/malformed metadata, invalid database UUID or takeover generation.
- Storage schema other than v3.
- One or more active leases.
- FREEZING, FROZEN or RECOVERY_REQUIRED, including zero-lease cases.
- Any non-null freeze identity field, including partially populated identity.
- Missing .35 metadata/challenge/receipt tables or required append-only triggers.
- Existing migration receipt with v2 state (partial state).
- v3 state with missing/mismatched/duplicate receipt.
- Malformed receipt, conflicting migration ID, wrong database UUID, wrong epoch or wrong digest pair.
- CAS update count other than exactly one.
- Busy/locked database beyond the configured bounded deadline.
- Invalid path, missing file, directory path or symlink path.

For each rejection, assert no digest/state/lease/receipt/metadata/takeover mutation and no partial migration table/trigger remains. Where the error occurs before SQLite can open the file, assert no file or directory was created.

### Concurrency
- Two independent SQLite connections/processes attempt migration against the same synthetic database.
- Exactly one transition and one receipt are committed.
- The losing attempt returns `already-applied` only after verifying the committed receipt, or fails with the documented bounded busy error; it must never create a second receipt.
- No test assumes PID absence or process termination grants migration authority.

### Historical and storage migration compatibility
- Pin historical v1 and v2 canonical bytes/digests independently of the mutable v3 policy.
- Keep the .35 storage-v2→v3 migration tests unchanged in semantics: all four durable modes, leases, .33 receipts and exact state preservation remain covered.
- Prove the storage-v2→v3 migration does not perform participant-manifest v2→v3 migration.
- Prove v1 legacy migration behavior remains explicitly pinned and is not accidentally recalculated from the new v3 arrays.
- Fresh databases use v3 only after the complete implementation is present.

## 8. Implementation order and acceptance gates

1. **Pre-change verification:** record exact main SHA; re-open .37.0-E/E-A, .35 migration and coordinator source; independently verify the three canonical manifest byte strings and digests.
2. **Historical contract tests:** pin v1/v2/v3 canonical JSON and hashes before mutating current policy.
3. **Explicit migration module:** implement path validation, bounded transaction, precondition validation, immutable receipt, CAS and idempotent result. Do not change live policy yet unless the same commit also makes every fresh/current coordinator path v3-compatible.
4. **Coordinator compatibility:** switch current policy to v3, preserve v1/v2 immutable historical checks, keep storage schema v3, and ensure constructor rejects old v2 manifest databases with an actionable message rather than auto-migrating them.
5. **Adversarial migration tests:** run success, preservation, rejection, append-only, idempotency and concurrency tests.
6. **Integration policy tests:** prove the nested `recovery.orchestrator` → `recovery.restore` → `archive.restore` → `archive.append` path reuses one lease ID under v3, and the equivalent path remains rejected before destination writes under the old v2 policy. These tests do not implement the SQLite snapshot restore operation boundary itself.
7. **Local verification:** targeted Prettier, ESLint, migration/coordinator Vitest files, and `tsconfig.lottery-worker.json` TypeScript check. Then run the full evidence-capture feature test folder once after targeted gates pass. Record operator-supplied output, exact test counts, Vitest version, exit codes and exact commit SHA. Do not claim unrun gates.
8. **Exact-SHA review:** inspect commit, confirm only approved files changed, verify clean main and remote SHA. No GitHub Actions inspection or execution.
9. **Documentation:** update README and implementation record only after actual source and local verification evidence exists.

Each implementation step is committed directly to `main` in a bounded commit. No branch or PR is created. No force-push, reset, database repair or destructive cleanup is allowed.

## 9. Explicit non-goals and stop conditions

This plan does not authorize:
- SQLite snapshot restore, recovery drill or recovery orchestrator implementation;
- production composition, services, routes, schedulers, live capture or deployment;
- Windows Job Object/process-tree fencing, supervisor attestation or OS-level writer ownership;
- migration of coordinator storage schema beyond its existing v3;
- changes to evidence-store, audit/archive, manifest files outside the coordinator participant policy, immutable objects or recovery candidates;
- Option B private archive append or any bypass of participant enforcement;
- migration from FREEZING, FROZEN or RECOVERY_REQUIRED, even if no lease remains;
- automatic recovery, stale lease deletion, freeze clearing, epoch reset or RECOVERY_REQUIRED reopening.

Stop without writes if any digest calculation, schema assumption, table/trigger inventory, state precondition, metadata validation, transaction guarantee or preservation assertion differs from this plan. Amend and re-review the plan rather than guessing.

Production remains **BLOCKED** before, during and after this migration.

## 10. Approval request

Review this plan against the current source and approve the exact implementation perimeter, migration API, receipt schema, transaction/CAS contract, idempotency behavior and regression matrix.

**Disposition:** implementation approved by the user with the explicit approval recorded above. The bounded source and regression-test implementation is complete at `2c479eb60bf5dea1527bf90fade565ad8a1e8f90`; local acceptance evidence and the exact-SHA review are recorded in [P5_DO_3c_37_0E_B_MANIFEST_V2_TO_V3_MIGRATION_IMPLEMENTATION_RECORD.md](./P5_DO_3c_37_0E_B_MANIFEST_V2_TO_V3_MIGRATION_IMPLEMENTATION_RECORD.md). No coordinator database was migrated by this implementation work, and production remains **BLOCKED**.
