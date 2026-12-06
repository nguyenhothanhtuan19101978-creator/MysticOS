# P5.DO.3c.35 — Quiescence Schema v3 Preservation Migration

**Status: IMPLEMENTED ON MAIN — MACHINE 2 VERIFICATION PENDING**  
**Baseline:** P5.DO.3c.34 takeover design  
**Implementation scope:** additive schema migration and durable takeover-ledger tables only  
**Production: BLOCKED**

## 1. Objective

Implement the safe schema foundation required by .34 without implementing or enabling freeze-owner takeover. The migration must preserve stuck v2 coordinator state and all existing evidence/lease rows. It must not silently recalculate the participant manifest or infer that any owner/lease is stale.

## 2. Schema v3 changes

The coordinator now uses schema version 3. Participant-manifest identity deliberately remains computed with the schema-v2 manifest input. This separates storage schema evolution from the participant contract and preserves the exact v2 digest used by existing leases, state and .33 attestations.

The additive v3 objects are:

- lottery_evidence_capture_quiescence_metadata: singleton stable database_uuid and takeover_generation initialized to zero.
- lottery_evidence_capture_quiescence_takeover_challenges: unique challenge and status/expiry fields for a future one-time challenge protocol.
- lottery_evidence_capture_quiescence_takeover_receipts: a structured receipt ledger binding database/freeze identity, prior and target owner identities, challenge, manifest and lease-inventory digests, authority/key identity, evidence and attestation hashes, and verification/commit timestamps.
- SQLite UPDATE/DELETE rejection triggers on takeover receipts, matching the existing .33 receipt protection pattern.

No API currently inserts challenges, consumes challenges, writes takeover receipts, increments takeover generation or changes freeze-owner fields. The tables are inert storage foundations.

## 3. v2 → v3 migration behavior

Migration runs inside the coordinator's existing BEGIN IMMEDIATE initialization transaction. It:

1. Creates the additive metadata/challenge/receipt tables and indexes/triggers transactionally.
2. Creates a random database UUID once when the v2 database has no v3 metadata row.
3. Requires SQLite PRAGMA integrity_check to return ok.
4. Requires the exact existing v2 participant-manifest digest.
5. For FREEZING and FROZEN, requires a complete freeze ID, owner instance/host/PID and canonical freeze-start timestamp.
6. Changes only schema_version from 2 to 3 using a compare-and-swap update.
7. Preserves the v2 participant-manifest digest, state mode/epoch/freeze/owner/error/timestamp fields, all operation-lease rows and all .33 owner-termination receipt rows.

The migration is permitted from OPEN, FREEZING, FROZEN and RECOVERY_REQUIRED; it does not require zero active leases. It never changes lease rows or .33 receipts. The transaction rolls back the new DDL/metadata and state-version update if validation fails.

The pre-existing v1 → current migration remains restricted to exact v1 manifest + OPEN + zero leases. It upgrades the participant digest to the preserved v2 participant-contract digest. This change does not broaden v1 migration safety.

## 4. Tests added

The coordinator suite now includes:

- v2 migration from each of OPEN, FREEZING, FROZEN and RECOVERY_REQUIRED;
- two persisted operation leases and an existing .33 reconciliation receipt in every mode case;
- exact row-value comparison before/after for state (except schema_version), all lease rows and all .33 receipt rows;
- stable database UUID across subsequent coordinator reopen;
- zero-initialized takeover generation and empty challenge/receipt ledgers after migration;
- SQLite integrity check after migration;
- append-only UPDATE/DELETE trigger tests for the new takeover receipt ledger;
- fail-closed rejection of a mismatched v2 participant manifest;
- fail-closed rejection when a schema-v3 database UUID row is missing (the coordinator never silently regenerates an identity for an existing v3 database).

These are synthetic SQLite tests. They do not validate real Windows supervisor process fencing, cross-host authority custody, evidence retrieval, or takeover execution.

## 5. Explicit limitations

- No takeover challenge issuance or verification API.
- No Ed25519 freeze-owner takeover attestation schema/verifier.
- No takeover compare-and-swap or idempotent receipt lookup.
- No update of freeze-owner identity or mode.
- No recovery-to-OPEN transition.
- No production supervisor integration, key provisioning, Windows process-tree fencing, writer/adapter integration or operational runbook.
- SQLite append-only triggers are local database controls, not external WORM custody or protection against privileged schema/database replacement.

## 6. Machine 2 verification

Run after syncing main from ui/command-center:

    npm ls vitest
    .\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureQuiescenceCoordinator.test.ts
    .\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture
    node .\node_modules\typescript\bin\tsc -p .\tsconfig.lottery-worker.json --noEmit

Record the exact commit, Vitest version, focused count, full feature-folder count and TypeScript result. A blank TypeScript output followed by the PowerShell prompt is a no-diagnostics PASS. Do not report test or typecheck success before Machine 2 supplies the output.

**Current disposition:** additive v3 migration and takeover-ledger schema are implemented on main; Machine 2 focused/full Vitest and TypeScript verification are pending. The takeover protocol remains design-only and inactive. Production remains **BLOCKED**.


## 7. Implementation commits

- Coordinator schema-v3 migration and inert takeover ledgers: `b9e63dcc72ebede95632afd22c5b65accea82816`.
- v2 state/lease/receipt preservation coverage: `05ca0ece427b59afc5071f055c502fe4be4efd61` and `e868f6fafa5172aa9fcca72a5dab52570d513b8a`.
- Missing-v3-identity fail-closed guard and regression test: `2c9a8eca296056348ac9037dbd48909dde7fe84d`, `0053b6d1a587baa26daa03969d7f0c01565e8742`, and `58d2a7a31031c3a3a4dc4b5a9252e75b7899e73d`.

Machine 2 must verify the final branch head after syncing; the test results remain pending.


## 7. Machine 2 verification — operator-supplied PASS

Machine 2 supplied the following output after syncing the implementation:

- Vitest runtime banner: v4.1.10.
- Focused `LotteryEvidenceCaptureQuiescenceCoordinator.test.ts`: 1 file, 23/23 tests passed; duration 2.44s.
- Full `tools/mystic-lottery-evidence-capture` suite: 37 files, 343/343 tests passed; duration 61.04s.
- `node .\\node_modules\\typescript\\bin\\tsc -p .\\tsconfig.lottery-worker.json --noEmit`: returned to the PowerShell prompt without diagnostics.

**Verification disposition:** Machine 2 focused tests, feature-folder suite and TypeScript check are recorded PASS based on operator-supplied terminal output. This does not establish Windows process-tree fencing, independent authority custody, takeover execution, production integration or production readiness. The freeze-owner takeover protocol remains inactive. Production remains **BLOCKED**.
