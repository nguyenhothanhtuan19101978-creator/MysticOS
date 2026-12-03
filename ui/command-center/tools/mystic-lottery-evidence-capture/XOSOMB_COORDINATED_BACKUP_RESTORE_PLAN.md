# XOSOMB Coordinated Backup and Restore Plan

Status: **IMPLEMENTED AS A QUIESCED LOCAL INTEGRATION TEST; MACHINE 1 TARGETED VERIFICATION PASSED**
Milestone: P5.DO.3c.16
Date: 2026-12-03

## Goal

Verify that a single, quiesced recovery set preserves the relationship among:

- the content-addressed filesystem object root;
- the SQLite attempt ledger; and
- the SQLite append-only audit database and chronological hash chain.

A restore is valid only when these three components come from the same coordinated backup point. Restoring only one database or only the object root is not an accepted recovery procedure.

## Implemented test boundary

`LotteryEvidenceCapturePersistenceAdapters.integration.test.ts` now adds a backup/restore integration case:

1. Execute a synthetic capture through the concrete worker, filesystem object store, SQLite attempt ledger and SQLite audit sink.
2. Confirm the attempt reaches `audited`, with one content-addressed object and one audit event.
3. Quiesce the test workload and close both SQLite connections.
4. Copy the complete source directory (object root, attempt DB, audit DB) to a backup directory.
5. Copy that backup to an isolated restore directory.
6. Reopen the restored adapters and verify:
   - attempt state, manifest content hash and storage key;
   - audit event identity and chronological hash chain;
   - exact restored object bytes;
   - full object SHA-256 integrity scan;
   - read-only orphan reconciliation reports no missing references or orphaned objects.

The test is deterministic and offline. It uses synthetic evidence and a local temporary directory. It does not contact XOSOMB or use a production database/object root.

## Operator backup procedure (production deployment)

The following procedure is a proposed operational contract, not an enabled backup service:

1. Stop admission of new capture attempts and disable/stop every worker using the persistence set.
2. Wait for all in-flight attempts to finish or reach a documented recoverable state. Record the worker shutdown and quiescence result.
3. Close all SQLite connections to both the attempt ledger and audit database. Do not copy a live WAL database by copying only its main `.sqlite` file.
4. Snapshot/copy the **entire** object root, attempt database and audit database as one recovery set. Preserve relative paths, ACLs, file metadata needed by the service, and any SQLite sidecar files that remain after clean close.
5. Generate an external backup inventory containing file paths, byte lengths and SHA-256 digests. Store that inventory separately from the backup set.
6. Retain the signed audit checkpoint archive and trusted public-key/key-ID records independently; the checkpoint archive is not replaced by a copy of the SQLite audit DB.
7. Record backup ID, creation time, host, volume/filesystem, software version, operator, source paths, quiescence evidence, inventory digest, and retention/expiry.

Do not label a backup successful if any writer remains active, a database close fails, an inventory entry is missing, or the three persistence components do not belong to the same backup ID.

## Operator restore procedure (production deployment)

1. Restore the three components into a new isolated staging location; never overwrite the active source in place.
2. Verify the external backup inventory and every copied file digest before opening the databases.
3. Open the restored attempt ledger and audit database using the supported application adapters.
4. Verify SQLite integrity using a separately reviewed integrity-check procedure; verify the chronological audit chain and any retained signed checkpoint using a trusted public key from outside the restored database.
5. Run the full object-store SHA-256 integrity scan.
6. Run read-only orphan reconciliation against the restored ledger and object root. Both missing referenced objects and unexpected orphan objects require operator review; do not auto-delete, rewrite, or promote evidence.
7. Confirm all restored attempts and manifests remain in their persisted states, including `pending_review`; restore must not approve sources or evidence.
8. Record verification output and operator approval before switching service configuration to the restored set.
9. Keep the previous set immutable and available for rollback according to retention policy.

## Consistency and safety rules

- Object root, attempt ledger and audit DB are one logical recovery set.
- A valid audit chain alone does not prove that referenced object bytes exist or are correct.
- Object hashes alone do not prove that the attempt ledger and audit history are consistent.
- Reconciliation checks key presence; the separate object integrity scan checks bytes.
- A signed checkpoint is useful only when the checkpoint and trusted key material are controlled independently from the database being restored.
- Never reconstruct missing evidence from a URL or silently rerun capture as a substitute for restore.
- Do not delete or quarantine orphaned objects automatically.
- Restored evidence remains `pending_review`; no draw validation, source activation, dataset publication or research activation follows from restore.

## Explicit limitations

The local integration test copies a quiesced directory on the test machine. It proves that the adapters can reopen a coherent copied recovery set and that the cross-store invariants remain valid for this fixture.

It does **not** prove:

- an atomic snapshot while writers are active;
- backup correctness on the actual production NTFS volume or storage controller;
- host/power-loss durability of directory entries;
- off-host backup availability, immutability, encryption, retention or disaster-site recovery;
- backup/restore performance, RPO/RTO, or service cutover behavior;
- independent archival of signed audit checkpoints or signing-key custody.

The previously accepted NTFS limitation remains unchanged: `directoryEntrySync: not-provided` and `hostPowerLossDurability: not-proven`. This work does not upgrade those guarantees.

## Acceptance criteria

- [x] Machine 1 targeted test passes for the new coordinated backup/restore case (5 files / 37 tests passed, 2026-12-03).
- [x] Existing persistence-adapter, orphan-reconciliation and SQLite audit/ledger/object-store adapter tests remain green in the targeted run (5 files / 37 tests).
- [x] Restored ledger record is `audited` and points to the restored object key.
- [x] Restored audit event exists and its chronological chain verifies.
- [x] Restored object bytes match the expected exact bytes and SHA-256.
- [x] Object integrity scan reports no findings.
- [x] Orphan reconciliation reports no missing references and no unexpected orphan objects.
- [ ] Production runbook is reviewed against the actual NTFS host/storage configuration before any deployment use (not covered by local integration test).

No live capture, scheduler, endpoint, production composition root or research activation is authorized by this milestone.


## Machine 1 verification record (2026-12-03)

- Command scope: persistence-adapter integration, orphan reconciler, SQLite audit sink, SQLite attempt ledger, filesystem immutable store.
- Result: **5 test files passed; 37 tests passed; 0 failed; 19.71s**.
- This verifies the quiesced local copy/restore fixture only. It does not establish a production backup snapshot, off-host retention, or NTFS host/power-loss durability.
