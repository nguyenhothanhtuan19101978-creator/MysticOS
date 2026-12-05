# P5.DO.3c.33 — Stale-owner Reconciliation and Evidence Ledger

**Status: SIGNED-ATTESTATION RECONCILIATION PRIMITIVE IMPLEMENTED — MACHINE 2 RETEST PENDING AFTER SYNTHETIC FIXTURE CORRECTION; TRUST AUTHORITY, FREEZE-OWNER TAKEOVER AND OPERATIONAL REOPEN OPEN**  
**Reviewed baseline before .33:** `220f2a2d87cfd21ebb9fd39ede3b8287fd06f683`  
**Coordinator core:** `LotteryEvidenceCaptureQuiescenceCoordinator.ts`  
**Attestation contract:** `LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestation.ts`  
**Production: BLOCKED**

## 1. Objective and boundary

The .32 core correctly retained operation-lease rows after process exit, but could not distinguish a live owner from an abandoned row and had no controlled way to resolve one. .33 adds a narrowly scoped, evidence-backed path for reconciling an operation lease after an explicit freeze has stopped new admission.

This is not automatic process-death detection. Lease age, PID absence, a reused PID, host reachability, or a timeout are not accepted as proof of owner termination. No TTL expiry or automatic row deletion is introduced.

## 2. Reconciliation workflow

1. A coordinator in `OPEN` starts the normal freeze. `beginFreeze()` moves the durable state to `FREEZING`; `waitForDrain()` is allowed to return `drain-pending` while one or more operation leases remain.
2. The exact in-memory freeze owner may call `beginOwnerTerminationReconciliation(attempt)` only when it has no local operation scopes and the matching `FREEZING` case still has active leases. This consumes the freeze-attempt capability and moves durable state to `RECOVERY_REQUIRED` with reason `stale_owner_reconciliation_required`. It does not remove any lease.
3. An external process-supervisor authority signs an attestation using Ed25519. The coordinator must be configured with that authority's trusted public key through `ownerTerminationAuthorities`; no authority is trusted by default.
4. The signed payload binds all of the following:
   - exact reconciliation freeze ID and epoch;
   - lease ID, operation kind, and a lease epoch strictly older than the freeze epoch;
   - complete participant set and the current participant-manifest digest;
   - owner host, PID, coordinator process-instance ID and lease acquisition time;
   - evidence reference, SHA-256 digest and canonical UTC verification time.
5. The coordinator checks the Ed25519 signature, authority ID, payload shape, timestamp, exact durable recovery case and exact active lease identity. The lease must belong to a pre-freeze epoch and must have been acquired no later than the freeze start. Evidence verification time must not be in the future and must be at or after the freeze start.
6. In one `BEGIN IMMEDIATE` transaction, it re-reads the recovery case and lease, inserts the reconciliation receipt, then deletes only the exact lease row identified by the signed payload. Any mismatch, missing row, invalid signature, untrusted authority or failed delete aborts the transaction.

The exported `serializeLotteryEvidenceCaptureQuiescenceOwnerTerminationPayload()` function defines the deterministic UTF-8 bytes that the external authority signs. The private signing key is not accepted by the coordinator and must remain outside the coordinator database and application host trust boundary.

## 3. Durable receipt and post-reconciliation behavior

Each successful reconciliation appends a receipt containing the exact lease snapshot, freeze ID/epoch, authority ID, SHA-256 fingerprint of the trusted Ed25519 public key (SPKI DER), evidence reference/hash, canonical-payload hash, signature hash, verification time and receipt time. The test suite checks that the persisted key fingerprint matches the configured public key. SQLite triggers reject UPDATE and DELETE against this receipt table.

The operation-lease deletion and receipt insertion are atomic in the same SQLite transaction. The coordinator exposes the records through `listOwnerTerminationReconciliationReceipts()`.

**Reconciliation does not reopen admission.** After one or all lease rows are reconciled, the durable mode remains `RECOVERY_REQUIRED`; the freeze identity and error reason remain present. The core intentionally provides no transition from this recovery case back to `OPEN`. A separate, reviewed recovery/diagnostic decision is required before any later work can consider reopening admission.

The SQLite triggers are local database controls, not external WORM, independent custody, signed audit anchoring or protection against a privileged actor who can replace the database and its schema.

## 4. Schema version 2

The .33 receipt ledger adds the `lottery_evidence_capture_quiescence_owner_termination_receipts` table and append-only triggers. A v1 coordinator database migrates to v2 only when all of these conditions hold:

- state is exactly `OPEN`;
- there are zero active operation leases;
- its participant-manifest digest exactly matches the known v1 manifest.

Any v1 database in `FREEZING`, `FROZEN`, `RECOVERY_REQUIRED`, with active leases, or with a different manifest fails closed. The migration does not delete or rewrite lease rows. No deployed production coordinator database is known to exist; validate any persistent development database before using this code.

## 5. Synthetic coverage added

The coordinator test file now covers:
- safe schema-v1 migration only from `OPEN` with zero leases, and refusal to migrate while any lease remains;
- a trusted Ed25519 attestation that matches the precise freeze, pre-freeze lease epoch, complete lease identity and participant manifest;
- append-only receipt behavior and the recorded SHA-256 fingerprint of the trusted public key;
- rejection of a forged signature, altered lease identity, an untrusted authority and evidence timestamped before the freeze;
- rejection of reconciliation once all leases have drained.

The coordinator test file now contains **17 test cases** (11 baseline .32 cases and 6 .33 additions). The tests use generated test-only Ed25519 keys and synthetic SQLite lease rows. They do not prove that a real Windows service supervisor can identify a process incarnation, establish that a process and all its children can no longer write, or safely manage production signing keys.

## 6. Unresolved trust and operational gates

- **Authority provisioning is not implemented.** No real supervisor key, key rotation process, offline trust root, authority enrollment or deployment secret custody has been configured. The receipt fingerprint records which trusted public key was used for verification; it does not by itself establish key provenance or external custody.
- **Process-start identity is not established by this code.** The lease records host, PID and a random coordinator-instance ID. The independent authority must demonstrate how it maps that exact instance to an OS/service process incarnation and proves that no process, child process, handle or delegated writer can continue using the protected stores. PID-only evidence is insufficient.
- **The authority's evidence is not fetched by the coordinator.** The code stores its reference and SHA-256 and verifies the authority's signature; it does not retrieve or independently validate the referenced supervisor evidence.
- **Stale freeze-owner takeover is not implemented.** .33 starts from a freeze attempt owned by the current coordinator. A process that crashes while owning an already persisted `FREEZING` or `FROZEN` state still leaves a blocked state requiring a separately reviewed takeover/recovery design.
- **No recovery-to-OPEN transition exists.** Removing the last abandoned lease still leaves `RECOVERY_REQUIRED`.
- **No existing adapter, constructor, Worker, XOSOMB path, checkpoint/archive writer, recovery orchestrator or read-only diagnostic has been integrated with this coordinator.** This primitive cannot yet establish repository-wide writer quiescence.
- No production process, database, source evidence, live transport, scheduler, service, endpoint, signing key or external destination was activated or modified.

## 7. Machine 2 verification

### First operator-supplied run and fixture correction

Machine 2 reported Vitest **4.1.10** and these results on the first .33 validation attempt:

- Focused coordinator suite: **16 passed / 1 failed** out of 17.
- Complete feature-folder suite: **36 files passed / 1 failed**; **336 passed / 1 failed** out of 337 tests.
- The same coordinator test failed in both runs: `reconciles one abandoned lease only with an exact trusted Ed25519 attestation and remains RECOVERY_REQUIRED`.
- The failure was caused by the synthetic stale-lease fixture using `acquiredAt = 2026-12-06T00:00:00.000Z`, a time later than the freeze start during the test. The coordinator correctly rejected this because a reconciled lease must predate its freeze.
- Fix commit: `df4e438f912fad32a524b8877e2b9d897c4918e8` changes only the synthetic fixture timestamp to the fixed pre-freeze time `2020-01-01T00:00:00.000Z`. It does not weaken or alter the coordinator's security guard.
- The supplied `tsc -p .\tsconfig.lottery-worker.json --noEmit` invocation returned no diagnostics and is recorded as PASS for the run before the fixture-only correction.

**Disposition:** the first test attempt is recorded as FAIL, not accepted. The focused coordinator suite, complete feature-folder suite and TypeScript command must be rerun against the exact corrected `main` commit. No .33 test or regression-suite PASS is claimed yet.

From `ui/command-center` on Machine 2, after syncing the current `main`:

```powershell
npm ls vitest
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureQuiescenceCoordinator.test.ts
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture
node .\node_modules\typescript\bin\tsc -p .\tsconfig.lottery-worker.json --noEmit
```

Record the focused coordinator count, complete feature-folder file/test totals, Vitest version, TypeScript output and exact `git rev-parse HEAD`.

## 8. Next gate

From `ui/command-center` on Machine 2, after syncing the current `main`:

```powershell
npm ls vitest
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureQuiescenceCoordinator.test.ts
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture
node .\node_modules\typescript\bin\tsc -p .\tsconfig.lottery-worker.json --noEmit
```

Record the focused coordinator count, complete feature-folder file/test totals, Vitest version, TypeScript output and exact `git rev-parse HEAD`. No .33 test or typecheck result is claimed until Machine 2 supplies those outputs.

## 9. Next gate

Before any operational use, separately review and provision the external authority contract and key custody, define a verified process-incarnation/child-writer termination method for the Windows deployment, and design stale freeze-owner takeover plus a reviewed recovery-to-OPEN decision. Only after those gates should the repository-wide direct-writer and adapter integration work proceed.

**Current disposition:** .33 adds a strict signed-attestation primitive and durable reconciliation receipts. Machine 2's first verification attempt exposed one synthetic timestamp-fixture error; commit `df4e438f912fad32a524b8877e2b9d897c4918e8` corrects the fixture and retesting is pending. External authority and process-liveness evidence are not provisioned; stale freeze-owner takeover, recovery reopening, adapter coverage and operational freeze remain open. Production remains **BLOCKED**.
