# XOSOMB Filesystem Crash Durability Review

Status: **PROCESS-CRASH RECOVERY VERIFIED; HOST/POWER-LOSS DURABILITY NOT PROVEN**
Scope: P5.DO.3c.14b–14b.3 filesystem durability review, Windows NTFS target decision, and explicit SQLite attempt-ledger sync policy.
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

## Windows production target decision (2026-12-03)

The operator has confirmed **Windows with an NTFS production volume** as the intended MysticOS deployment target. The current filesystem adapter remains a Node.js implementation using file-handle `sync()` followed by a same-directory hard link; it does not perform a directory metadata flush.

The adapter now exposes `getDurabilityCapabilities()`. Its explicit report is:

- `fileContentSync: "file-handle-sync"`
- `atomicNoOverwritePublication: "same-directory-hard-link"`
- `directoryEntrySync: "not-provided"`
- `hostPowerLossDurability: "not-proven"`

This report is deliberately conservative and is not a production-readiness signal. It prevents callers and diagnostics from interpreting the existing file flush as proof that the published directory entry is power-loss durable.

### Windows NTFS decision (P5.DO.3c.14b.3, 2026-12-03)

The operator explicitly confirmed NTFS for the production volume and chose to retain the current publication implementation. No native Windows directory-flush implementation will be added in this milestone.

- Keep same-directory hard-link publication for atomic no-overwrite semantics.
- Keep file-handle `sync()` before publication.
- Keep the capability report unchanged: directory-entry sync is not provided; host/power-loss durability is not proven.
- Do not claim that NTFS, file-content sync, or process-crash recovery proves the newly linked directory entry survives sudden power loss.
- Treat the weaker guarantee as an explicit deployment limitation. Before production approval, document and approve the residual risk and validate coordinated backup/restore and recovery procedures on the actual host/storage stack.

This is a deliberate decision not to implement an unverified Win32 workaround. The existing implementation is retained; this decision does not upgrade its durability guarantee or close the production-readiness gate.
### Windows API boundary

Microsoft documents that a directory handle is obtained with `CreateFile` plus `FILE_FLAG_BACKUP_SEMANTICS`, and documents a limited set of APIs that accept directory handles. The `FlushFileBuffers` contract describes flushing an open file handle with `GENERIC_WRITE`; the documentation does not establish that calling it on a directory handle flushes the directory entry created by this adapter. Separately, `FILE_FLAG_WRITE_THROUGH` can flush metadata changes resulting from processing a file write request, including certain rename operations, but the current Node implementation publishes via a separate hard-link operation and does not set this flag on a native Windows handle.

References:
- https://learn.microsoft.com/en-us/windows/win32/fileio/obtaining-a-handle-to-a-directory
- https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-flushfilebuffers
- https://learn.microsoft.com/en-us/windows/win32/api/fileapi/ns-fileapi-createfile3_extended_parameters

**Decision:** do not add a guessed `fsync(directory)` call, swallow an unsupported error, or label the current hard-link publication as host-crash durable. For the confirmed NTFS target, retain the current atomic hard-link no-overwrite implementation and explicitly accept that directory-entry durability is not proven. Deployment hardware/controller flush behavior and coordinated backup/restore remain separate validation gates.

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

1. Record the accepted NTFS durability limitation in deployment risk acceptance and operator runbooks; do not represent it as directory-entry durability.
2. Test backup/restore of object root, ledger and audit DB as a coordinated recovery set on the actual deployment host/storage stack.
3. Define monitoring and recovery handling for ledger references whose object keys are missing after restart.
4. Keep live XOSOMB capture, scheduler and research activation disabled until governance and operational blockers are closed.
