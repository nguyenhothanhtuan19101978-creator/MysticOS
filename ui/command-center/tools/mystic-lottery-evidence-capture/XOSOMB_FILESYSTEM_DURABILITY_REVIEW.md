# XOSOMB Filesystem Crash Durability Review

Status: **PROCESS-CRASH RECOVERY VERIFIED; HOST/POWER-LOSS DURABILITY NOT PROVEN**
Scope: P5.DO.3c.14b read-only review plus explicit SQLite attempt-ledger sync policy.
Review date: 2026-12-03.

## Evidence reviewed

- `FileSystemLotteryEvidenceCaptureImmutableStore.ts`
- `FileSystemLotteryEvidenceCaptureImmutableStore.test.ts`
- `SqliteLotteryEvidenceCaptureAttemptLedger.ts`
- `SqliteLotteryEvidenceCaptureAuditSink.ts`
- `LotteryEvidenceCaptureOrphanReconciler.ts`
- XOSOMB process-recovery test result from Machine 1: 10/10 passed.

## Filesystem publication sequence

The immutable store currently:

1. Validates the canonical SHA-256 key and hashes the exact input bytes.
2. Creates root, hash and shard directories.
3. Creates a unique `.pending-<uuid>` file in the target shard.
4. Writes bytes, changes mode to read-only, calls file-handle `sync()`, then closes the file.
5. Publishes the final content-addressed name with a same-directory hard link, which does not replace an existing key.
6. Removes the temporary name in a finally block.

This provides exact-byte verification, atomic no-overwrite publication on filesystems supporting hard links, and file-content flush before publication.

## Blocking durability gap

The implementation does **not** open and sync the containing shard directory after creating the hard link. It also does not explicitly sync parent directories after creating the root/hash/shard directory hierarchy.

Consequently, a successful process-level operation and a flushed file's contents do not prove that the new directory entry and directory hierarchy survive sudden host/power loss on every filesystem. A possible failure mode is that SQLite records the object as `stored`, while after a host crash the object name is absent. The read-only reconciler can detect a missing referenced key after restart, but cannot restore the bytes.

The current tests cover process restart and ordinary filesystem behavior; they do not simulate power loss, storage-controller cache loss, filesystem journal replay, or actual deployment-volume semantics.

## SQLite durability

The audit sink explicitly configures WAL and `synchronous=FULL`.

The attempt ledger previously relied on SQLite's default synchronous setting. It now explicitly configures:

- `PRAGMA journal_mode = WAL`
- `PRAGMA synchronous = FULL`
- `PRAGMA busy_timeout = 5000`

This makes the intended SQLite commit policy explicit for the attempt state transition. It does not compensate for missing filesystem directory-entry durability and does not prove storage hardware honors flush requests.

## Reconciliation limits

The orphan reconciler is read-only and compares ledger references with published object keys. It:

- detects a published object not referenced by a stored/audited attempt;
- detects a stored/audited attempt whose object key is absent;
- does not delete, repair, quarantine or rewrite anything;
- does not re-hash object contents, so key presence is not byte-integrity verification;
- can report a transient orphan if run concurrently between object publication and the ledger's stored transition.

A separate integrity scan that re-hashes every object is not currently provided by this reconciler. The filesystem immutable store now exposes `verifyObjectIntegrity()` as a separate read-only full-byte SHA-256 scan; it reports corruption/unreadable objects without modifying them. This is not automatically invoked by orphan reconciliation and can be I/O-intensive.

## Decision

**P5.DO.3c.14b is an audit finding, not production approval.**

Before production, choose and document supported OS/filesystem combinations and implement a platform-appropriate directory durability strategy (or explicitly accept a weaker guarantee with compensating recovery design). Then verify it on the actual deployment volume with crash/restart and backup/restore drills.

Do not assume POSIX directory fsync is portable to Windows. Do not silently ignore unsupported directory-sync errors. Any implementation must fail closed or expose a clearly documented durability capability state.

## Required next work

1. Define deployment target OS, filesystem, mount/options and storage guarantees.
2. Design a platform-specific directory sync abstraction and error policy.
3. Add deterministic tests for supported and unsupported directory-sync behavior.
4. Add a full object integrity scan that hashes bytes and reports corruption without mutation.
5. Test backup/restore of object root, ledger and audit DB as a coordinated recovery set.
6. Keep live XOSOMB capture, scheduler and research activation disabled until governance and operational blockers are closed.
