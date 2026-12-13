import { DatabaseSync } from "node:sqlite";
import {
  assertLotteryEvidenceCaptureSqliteFileHeader,
  assertLotteryEvidenceCaptureSqliteSchema,
} from "./LotteryEvidenceCaptureSqliteBootstrapGuard.js";
import {
  constructLotteryEvidenceCaptureProtectedAdapter,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import {
  canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath,
  isSameLotteryEvidenceCaptureQuiescenceDatabaseFile,
} from "./LotteryEvidenceCaptureQuiescenceCoordinator.js";
import type {
  LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
  LotteryEvidenceCaptureAuditCheckpointArchiveReader,
  LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
  type LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import { parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";

interface ArchiveRow {
  readonly archive_sequence: number;
  readonly archive_record_id: string;
  readonly canonical_entry: string;
}

/**
 * Durable local SQLite provider for signed checkpoint-chain entries.
 *
 * This is a local persistence adapter, not an independent/WORM custody system.
 * UPDATE and DELETE are rejected by database triggers. A privileged actor who
 * can replace the database file can still rewrite the complete store.
 */
export class SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider
  implements
    LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
    LotteryEvidenceCaptureAuditCheckpointArchiveReader
{
  private readonly database: DatabaseSync;
  private readonly trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  private readonly coordinator: LotteryEvidenceCaptureQuiescenceCoordinatorDependency["coordinator"];
  private closed = false;
  private appendInProgress = false;
  private restoreInProgress = false;

  constructor(
    databasePath: string,
    trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
    dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
  ) {
    this.trustedKeys = trustedKeys;
    this.database = constructLotteryEvidenceCaptureProtectedAdapter({
      dependency,
      participantId: "archive.bootstrap",
      construct: () => {
        if (!databasePath.trim() || databasePath === ":memory:") {
          throw new Error(
            "Checkpoint archive provider requires a persistent SQLite path",
          );
        }
        const canonicalPath =
          canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath(
            databasePath,
          );
        if (
          canonicalPath === dependency.databasePath ||
          isSameLotteryEvidenceCaptureQuiescenceDatabaseFile(
            canonicalPath,
            dependency.databasePath,
          )
        ) {
          throw new Error(
            "Checkpoint archive provider and quiescence coordinator require distinct database paths",
          );
        }
        assertLotteryEvidenceCaptureSqliteFileHeader(canonicalPath);
        const database = new DatabaseSync(canonicalPath);
        try {
          assertLotteryEvidenceCaptureSqliteSchema(
            database,
            "Checkpoint archive",
            [
              {
                name: "lottery_evidence_capture_checkpoint_archive",
                required: true,
                columns: {
                  archive_sequence: "INTEGER",
                  archive_record_id: "TEXT",
                  canonical_entry: "TEXT",
                },
              },
            ],
          );
          database.exec("PRAGMA journal_mode = WAL");
          database.exec("PRAGMA synchronous = FULL");
          database.exec("PRAGMA busy_timeout = 5000");
          database.exec(`
            CREATE TABLE IF NOT EXISTS lottery_evidence_capture_checkpoint_archive (
              archive_sequence INTEGER PRIMARY KEY NOT NULL CHECK (archive_sequence > 0),
              archive_record_id TEXT NOT NULL UNIQUE,
              canonical_entry TEXT NOT NULL
            )
          `);
          database.exec(`
            CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_checkpoint_archive_no_update
            BEFORE UPDATE ON lottery_evidence_capture_checkpoint_archive
            BEGIN SELECT RAISE(ABORT, 'checkpoint archive is append-only'); END
          `);
          database.exec(`
            CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_checkpoint_archive_no_delete
            BEFORE DELETE ON lottery_evidence_capture_checkpoint_archive
            BEGIN SELECT RAISE(ABORT, 'checkpoint archive is append-only'); END
          `);
          return database;
        } catch (error) {
          database.close();
          throw error;
        }
      },
    });
    this.coordinator = dependency.coordinator;
  }

  private ensureOpen(): void {
    if (this.closed) throw new Error("Checkpoint archive provider is closed");
  }

  private readRows(): ArchiveRow[] {
    return this.database
      .prepare(
        "SELECT archive_sequence, archive_record_id, canonical_entry FROM lottery_evidence_capture_checkpoint_archive ORDER BY archive_sequence ASC",
      )
      .all() as unknown as ArchiveRow[];
  }

  private rowsMatch(
    left: readonly ArchiveRow[],
    right: readonly ArchiveRow[],
  ): boolean {
    return (
      left.length === right.length &&
      left.every(
        (row, index) =>
          row.archive_sequence === right[index].archive_sequence &&
          row.archive_record_id === right[index].archive_record_id &&
          row.canonical_entry === right[index].canonical_entry,
      )
    );
  }

  async append(
    canonicalRecord: string,
  ): Promise<{ readonly archiveRecordId: string }> {
    return this.coordinator.runParticipant("archive.append", () => {
      if (this.restoreInProgress) {
        throw new Error("Cannot append checkpoint archive during restore");
      }
      return this.appendCore(canonicalRecord);
    });
  }

  private async appendCore(
    canonicalRecord: string,
  ): Promise<{ readonly archiveRecordId: string }> {
    this.ensureOpen();
    if (this.appendInProgress)
      throw new Error(
        "Concurrent append on the same archive provider is not supported",
      );
    const candidate =
      parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        canonicalRecord,
      );
    this.appendInProgress = true;
    try {
      // Signature resolution is asynchronous. Verify outside the SQLite write
      // transaction so another connection can make progress on the event loop.
      // BEGIN IMMEDIATE then protects a compare-and-append against that snapshot.
      while (true) {
        const observedRows = this.readRows();
        const existing = observedRows.find(
          (row) => row.archive_record_id === candidate.record.archiveRecordId,
        );
        if (existing && existing.canonical_entry !== canonicalRecord) {
          throw new Error("Checkpoint archive overwrite forbidden");
        }
        if (
          !existing &&
          candidate.archiveSequence !== observedRows.length + 1
        ) {
          throw new Error("Checkpoint archive sequence gap or rollback");
        }

        const entries: LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry[] =
          [
            ...observedRows.map((row) =>
              parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
                row.canonical_entry,
              ),
            ),
            ...(existing ? [] : [candidate]),
          ];
        const verification =
          await verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
            entries,
            trustedKeys: this.trustedKeys,
          });
        if (!verification.valid) {
          throw new Error(
            (existing
              ? "Existing checkpoint archive chain is invalid: "
              : "Checkpoint archive chain verification failed: ") +
              verification.errors.join(", "),
          );
        }

        this.database.exec("BEGIN IMMEDIATE");
        try {
          const lockedRows = this.readRows();
          if (!this.rowsMatch(observedRows, lockedRows)) {
            this.database.exec("ROLLBACK");
            continue;
          }
          if (!existing) {
            this.database
              .prepare(
                "INSERT INTO lottery_evidence_capture_checkpoint_archive (archive_sequence, archive_record_id, canonical_entry) VALUES (?, ?, ?)",
              )
              .run(
                candidate.archiveSequence,
                candidate.record.archiveRecordId,
                canonicalRecord,
              );
          }
          this.database.exec("COMMIT");
          return Object.freeze({
            archiveRecordId: candidate.record.archiveRecordId,
          });
        } catch (error) {
          try {
            this.database.exec("ROLLBACK");
          } catch {
            /* transaction may already be closed */
          }
          throw error;
        }
      }
    } finally {
      this.appendInProgress = false;
    }
  }

  /**
   * Export exact canonical archive entry bytes in sequence order after verifying
   * the complete chain. The returned strings are immutable snapshot material;
   * callers must still bind the result to the independent signed recovery anchor.
   */
  async exportCanonicalEntries(): Promise<readonly string[]> {
    this.ensureOpen();
    const rows = this.readRows();
    const entries = rows.map((row) =>
      parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        row.canonical_entry,
      ),
    );
    const verification =
      await verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        entries,
        trustedKeys: this.trustedKeys,
      });
    if (
      !verification.valid ||
      verification.verifiedRecordCount !== rows.length
    ) {
      throw new Error(
        "Cannot export an invalid checkpoint archive: " +
          verification.errors.join(", "),
      );
    }
    return Object.freeze(rows.map((row) => row.canonical_entry));
  }

  /**
   * Restore exact canonical entries into a newly created, empty archive DB.
   * A failed multi-entry restore leaves a partial disposable target; callers
   * must discard that target and retry into another empty DB, never reuse it.
   */
  async restoreCanonicalEntries(entries: readonly string[]): Promise<void> {
    // Snapshot caller-owned input at the public boundary, before coordinator admission can yield.
    const restoreEntries = [...entries];
    return this.coordinator.runParticipant("archive.restore", () =>
      this.restoreCore(restoreEntries),
    );
  }

  private async restoreCore(entries: readonly string[]): Promise<void> {
    this.ensureOpen();
    if (this.restoreInProgress) {
      throw new Error(
        "Concurrent restore on the same archive provider is not supported",
      );
    }
    if (this.appendInProgress) {
      throw new Error("Cannot restore checkpoint archive during append");
    }
    this.restoreInProgress = true;
    try {
      if (this.readRows().length !== 0) {
        throw new Error("Archive restore target must be empty");
      }
      for (let index = 0; index < entries.length; index += 1) {
        const canonicalEntry = entries[index];
        const parsed =
          parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
            canonicalEntry,
          );
        if (parsed.archiveSequence !== index + 1) {
          throw new Error(
            "Archive restore entries are not contiguous from genesis",
          );
        }
        await this.appendCore(canonicalEntry);
        const readBack = await this.get(parsed.record.archiveRecordId);
        if (readBack !== canonicalEntry) {
          throw new Error(
            "Archive restore exact-byte read-back failed at sequence " +
              (index + 1),
          );
        }
      }
      const rows = this.readRows();
      const verification =
        await verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
          entries: rows.map((row) =>
            parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
              row.canonical_entry,
            ),
          ),
          trustedKeys: this.trustedKeys,
        });
      this.database.exec("BEGIN IMMEDIATE");
      try {
        const rowsAfterVerification = this.readRows();
        if (!this.rowsMatch(rows, rowsAfterVerification)) {
          throw new Error(
            "Restored archive changed during final chain verification",
          );
        }
        this.database.exec("COMMIT");
      } catch (error) {
        try {
          this.database.exec("ROLLBACK");
        } catch {
          /* transaction may already be closed */
        }
        throw error;
      }
      if (
        !verification.valid ||
        verification.verifiedRecordCount !== entries.length
      ) {
        throw new Error(
          "Restored archive verification failed: " +
            verification.errors.join(", "),
        );
      }
    } finally {
      this.restoreInProgress = false;
    }
  }

  async get(archiveRecordId: string): Promise<string | null> {
    this.ensureOpen();
    const row = this.database
      .prepare(
        "SELECT canonical_entry FROM lottery_evidence_capture_checkpoint_archive WHERE archive_record_id = ?",
      )
      .get(archiveRecordId) as { canonical_entry: string } | undefined;
    return row?.canonical_entry ?? null;
  }

  async list(): Promise<readonly string[]> {
    this.ensureOpen();
    const rows = this.database
      .prepare(
        "SELECT archive_record_id FROM lottery_evidence_capture_checkpoint_archive ORDER BY archive_sequence ASC",
      )
      .all() as unknown as Array<{ archive_record_id: string }>;
    return Object.freeze(rows.map((row) => row.archive_record_id));
  }

  close(): void {
    if (this.closed) return;
    if (this.appendInProgress || this.restoreInProgress) {
      throw new Error(
        "Cannot close checkpoint archive provider during append or restore",
      );
    }
    this.database.close();
    this.closed = true;
  }
}
