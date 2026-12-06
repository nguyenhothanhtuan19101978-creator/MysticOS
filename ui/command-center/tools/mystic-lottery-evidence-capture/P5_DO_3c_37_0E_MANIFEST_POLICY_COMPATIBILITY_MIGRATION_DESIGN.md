# P5.DO.3c.37.0-E — Manifest Policy Compatibility Migration Design

**Status: PROPOSED — REQUIRES EXPLICIT APPROVAL BEFORE IMPLEMENTATION**  
**Decision context:** .37.0-C approved nested `archive.append` work inside a complete `recovery.restore` scope and one parent operation lease.  
**Baseline main:** `ca90aec90471a63939b3b36d4dfba6bc904aaf14`  
**Current coordinator storage schema:** `SCHEMA_VERSION = 3`  
**Current participant-manifest schema:** `PARTICIPANT_MANIFEST_SCHEMA_VERSION = 2`  
**Current manifest v2 digest (pre-change):** `1ebf453066706558b0850a7ade2292df0ffe83b1ae1362b3016acf1aaac69617`  
**Frozen legacy v1 digest:** `f558268df239b7e8b2f557fdcd7ab4d1bbc088b6cf4c38b5567df825aae9de92`  
**Candidate manifest v3 digest if Option A is approved:** `c3713bb5a5f3d2c0d4d0f1c7c81ae1252b2c8768cb2f39ac44607f582e466fbb`  
**Runtime changes:** none  
**Production:** **BLOCKED**

## 1. Problem

The coordinator policy for `recovery.restore` currently includes:
- `recovery.restore`
- `audit.restore`
- `archive.restore`

The policy for `recovery.orchestrator` includes those participants through the complete orchestrator scope, but neither policy includes `archive.append`.

The approved .37.0-C contract requires restore replay to call the guarded archive append participant while retaining the same operation lease. The current coordinator's `runParticipant()` rejects any nested participant absent from the active operation's compiled participant set. Therefore current policy is incompatible with the approved C decision.

The digest includes both participant IDs and operation-policy participant sets. Adding `archive.append` to either operation changes the digest even though no new participant ID is introduced.

A further compatibility issue exists: current `manifestDigestForSchema(schemaVersion)` recomputes historical schema 1/2 digests from the mutable current manifest arrays and policies. If the policies are edited first, the current v1/v2 migration checks will no longer calculate the historical digests stored by existing coordinator databases. Historical manifest identity must be frozen before changing the live policy.

## 2. Recommended decision — Option A

Add the existing `archive.append` participant to both:
- `recovery.restore`
- `recovery.orchestrator`

No participant ID is added. The resulting policy allows:
- direct restore helper: `recovery.restore` → `archive.restore` → nested `archive.append`;
- full orchestrator: `recovery.orchestrator` → nested `recovery.restore` → `archive.restore` → nested `archive.append`;
- all nested calls to reuse the single parent lease and its epoch.

This matches the approved .37.0-C semantics and the existing .31B design statement that `restoreCanonicalEntries()` replays through `append()` under the same lease.

The new policy must be encoded as participant-manifest schema version 3. Do not leave the changed policy labeled schema version 2.

## 3. Candidate manifest identity

The pre-change v2 digest was recomputed from the checked-in current participant and operation arrays, matching the existing coordinator digest algorithm:

`1ebf453066706558b0850a7ade2292df0ffe83b1ae1362b3016acf1aaac69617`

The v1 schema-version digest is:

`f558268df239b7e8b2f557fdcd7ab4d1bbc088b6cf4c38b5567df825aae9de92`

The candidate v3 digest, after adding `archive.append` to the two policies and changing only participant-manifest schema version to 3, is:

`c3713bb5a5f3d2c0d4d0f1c7c81ae1252b2c8768cb2f39ac44607f582e466fbb`

These values are design calculations, not runtime verification. Before implementation, add deterministic unit tests that independently pin the canonical JSON bytes and each expected digest. Do not compute the expected legacy digest using the same mutable current arrays being migrated.

## 4. Required migration architecture

Keep the storage schema version and participant-manifest schema version separate:
- storage schema remains v3;
- participant manifest advances from v2 to v3.

Do not label the manifest-only change as a new SQLite schema version unless implementation proves a storage DDL change is required. Do not silently rewrite or regenerate historical identity.

### 4.1 Freeze historical manifests

Replace the current generic historical digest recomputation with immutable historical contract representations or fixed verified digest constants for manifest v1 and v2.

Required behavior:
1. v1 migration checks the exact frozen v1 digest.
2. v2 storage migration checks the exact frozen v2 digest, even after current operation policies become manifest v3.
3. New coordinator instances for fresh databases use manifest v3.
4. Tests pin the historical v1/v2 canonical manifests/digests; tests must not call a helper that reuses the current mutable manifest to construct its own expected legacy value.

### 4.2 Preserve existing schema-v2 → storage-v3 migration

Keep the already implemented additive storage migration independent of participant-manifest migration:
- require SQLite `integrity_check=ok`;
- validate the frozen historical v2 digest;
- preserve `OPEN`, `FREEZING`, `FROZEN` and `RECOVERY_REQUIRED` modes;
- preserve epoch and every freeze/owner/error/timestamp field;
- preserve every operation lease row byte-for-byte;
- preserve all .33 owner-termination reconciliation receipts byte-for-byte;
- preserve the .35 database UUID, takeover-generation metadata, challenge/receipt tables and append-only triggers;
- change only storage `schema_version` from 2 to 3, as in the existing .35 migration.

This phase must not change the participant-manifest digest.

### 4.3 Separate v2 → v3 participant-manifest migration

Add a separately identified, explicit migration from the old v2 manifest digest to the candidate v3 digest. Do not combine it with normal adapter construction.

The proposed migration must:
1. Open the existing coordinator database under a bounded transaction and require SQLite `integrity_check=ok`.
2. Require storage schema v3 and the valid existing .35 metadata/database UUID.
3. Require the exact old manifest-v2 digest.
4. Require mode exactly `OPEN`.
5. Require zero active operation leases.
6. Require all active freeze identity fields to be null; there must be no in-progress or unresolved freeze.
7. Never migrate `FREEZING`, `FROZEN`, or `RECOVERY_REQUIRED` state, even if lease count is zero.
8. Append one immutable manifest-migration receipt binding database UUID, old/new manifest versions and digests, observed epoch, migration identifier and timestamp.
9. Compare-and-swap only `participant_manifest_digest` on the singleton state row; preserve mode, epoch, last error, updated history and storage schema.
10. Preserve every existing .33 freeze/owner-termination receipt and every .35 takeover row. No row may be deleted, rewritten, re-signed or reinterpreted.
11. Commit the receipt and digest transition atomically. Any validation failure rolls back all writes.
12. Reject a repeated migration unless the database already has the exact new digest and a matching completed receipt; idempotency must never infer or repair a partial/ambiguous state.

The receipt table must have UPDATE/DELETE rejection triggers. The migration must not create, acquire, release or delete an operation lease.

### 4.4 Fail-closed handling of non-OPEN databases

A database in `FREEZING`, `FROZEN`, or `RECOVERY_REQUIRED`, or with any active lease, remains on the old manifest digest and must not be upgraded by this manifest migration.

Do not:
- clear a freeze;
- advance/reset an epoch;
- delete stale leases;
- synthesize a successful owner-termination attestation;
- mark a freeze complete;
- change a recovery-required state to OPEN.

Such a database needs its existing owner/lease recovery procedure to finish safely before a manifest migration can be attempted. If the required owner process or supervisor evidence is unavailable, the upgrade remains blocked. The .36 Windows supervisor design is not currently implemented, so no automatic recovery path may be assumed.

This strict restriction is a compatibility safety gate. It is separate from the .35 storage-schema migration, which intentionally preserves stuck modes and active leases.

## 5. Rollout and admission sequence

The future implementation/operations slice must specify a controlled sequence:

1. Stop new host composition/admission.
2. Prove all old processes are stopped or drained; do not assume a package upgrade fences an existing writer.
3. Inspect the coordinator database read-only and confirm storage schema v3, manifest-v2 digest, mode OPEN, zero leases, and no active freeze identity.
4. Run the explicit manifest migration transaction.
5. Reopen the coordinator and confirm manifest-v3 digest, OPEN mode, unchanged epoch/state, zero leases, and one valid immutable migration receipt.
6. Only then construct protected adapters and inject the single canonical coordinator instance.
7. If any precondition fails, retain the old database exactly as-is and do not construct new protected adapters.

No evidence adapter may auto-migrate the coordinator as a constructor side effect.

## 6. Required regression tests

Before acceptance, tests must prove:

- exact pinned v1/v2 legacy digests remain stable after current manifest v3 changes;
- fresh database initialization writes the candidate manifest-v3 digest;
- v2 storage schema migration in all four modes continues to preserve state, leases, .33 receipts and .35 metadata while retaining the v2 digest;
- manifest-v2→v3 migration succeeds only for storage-v3 + OPEN + zero leases + null active freeze identity;
- migration preserves every unrelated state field and every existing lease/receipt/takeover row;
- migration receipt is immutable under UPDATE/DELETE;
- wrong digest, bad integrity, missing metadata/database UUID, active lease, FREEZING, FROZEN, RECOVERY_REQUIRED, or non-null freeze identity fails closed with byte-for-byte database-state preservation;
- concurrent migrators produce exactly one committed transition and one matching receipt;
- reopening with v3 accepts only the exact new digest;
- a nested `recovery.orchestrator` → `recovery.restore` → `archive.restore` → `archive.append` path reuses one lease ID;
- the same nested path is rejected before destination writes when the parent policy omits a required participant;
- an incompatible legacy coordinator database cannot silently start a new protected writer composition.

All migration tests use isolated temporary databases and synthetic rows. They do not exercise live evidence stores or production activation.

## 7. Alternative Option B — not recommended under the approved C decision

An alternative is to treat each restore append as an internal write owned solely by `archive.restore`, bypassing the public `archive.append` participant during restore. This could avoid the operation-policy digest change, but it changes the explicit .37.0-C requirement that nested append calls use the `archive.append` participant. It would also require a separate, restricted restore-specific append port and adversarial tests proving the private path cannot be invoked outside the restore scope.

Option B is not selected here. It should be reconsidered only if the user explicitly revises the .37.0-C contract.

## 8. Decision request and boundaries

**Recommendation:** Approve Option A and its explicit manifest-v2→v3 migration design as a separate design decision. This would authorize implementation of the manifest compatibility mechanism only after .37.0 closure and the .37.1/.37.2 implementation plan is separately approved.

This document itself:
- does not change `LotteryEvidenceCaptureQuiescenceParticipants.ts`;
- does not change `PARTICIPANT_MANIFEST_SCHEMA_VERSION`;
- does not modify coordinator code or database schema;
- does not execute a migration;
- does not modify leases, receipts, evidence, archives or recovery candidates;
- does not claim tests or CI passed;
- does not authorize production.

**Disposition:** Proposed Option A compatibility design. Await explicit approval before implementation. .37.0 remains OPEN. Production remains **BLOCKED**.
