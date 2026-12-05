import { DatabaseSync } from "node:sqlite";
import type {
  LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
  LotteryEvidenceCaptureAuditCheckpointArchiveReader,
  LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
  type LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import {
  parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";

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
  implements LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
    LotteryEvidenceCaptureAuditCheckpointArchiveReader {
  private readonly database: DatabaseSync;
  private readonly trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  private closed = false;
  private appendInProgress = false;

  constructor(
    databasePath: string,
    trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
  ) {
    if (!databasePath.trim() || databasePath === ":memory:") {
      throw new Error("Checkpoint archive provider requires a persistent SQLite path");
    }
    this.trustedKeys = trustedKeys;
    this.database = new DatabaseSync(databasePath);
    this.database.exec("PRAGMA journal_mode = WAL");
    this.database.exec("PRAGMA synchronous = FULL");
    this.database.exec("PRAGMA busy_timeout = 5000");
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS lottery_evidence_capture_checkpoint_archive (
        archive_sequence INTEGER PRIMARY KEY NOT NULL CHECK (archive_sequence > 0),
        archive_record_id TEXT NOT NULL UNIQUE,
        canonical_entry TEXT NOT NULL
      )
    `);
    this.database.exec(`
      CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_checkpoint_archive_no_update
      BEFORE UPDATE ON lottery_evidence_capture_checkpoint_archive
      BEGIN SELECT RAISE(ABORT, 'checkpoint archive is append-only'); END
    `);
    this.database.exec(`
      CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_checkpoint_archive_no_delete
      BEFORE DELETE ON lottery_evidence_capture_checkpoint_archive
      BEGIN SELECT RAISE(ABORT, 'checkpoint archive is append-only'); END
    `);
  }

  private ensureOpen(): void {
    if (this.closed) throw new Error("Checkpoint archive provider is closed");
  }

  async append(canonicalRecord: string): Promise<{ readonly archiveRecordId: string }> {
    this.ensureOpen();
    if (this.appendInProgress) throw new Error("Concurrent append on the same archive provider is not supported");
    const candidate = parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(canonicalRecord);
    this.appendInProgress = true;
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const rows = this.database.prepare(
        "SELECT archive_sequence, archive_record_id, canonical_entry FROM lottery_evidence_capture_checkpoint_archive ORDER BY archive_sequence ASC",
      ).all() as unknown as ArchiveRow[];
      const existing = rows.find(row => row.archive_record_id === candidate.record.archiveRecordId);
      if (existing) {
        if (existing.canonical_entry !== canonicalRecord) {
          throw new Error("Checkpoint archive overwrite forbidden");
        }
        const currentEntries = rows.map(row =>
          parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(row.canonical_entry));
        const verification = await verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
          entries: currentEntries,
          trustedKeys: this.trustedKeys,
        });
        if (!verification.valid) {
          throw new Error("Existing checkpoint archive chain is invalid: " + verification.errors.join(", "));
        }
        this.database.exec("COMMIT");
        return Object.freeze({ archiveRecordId: candidate.record.archiveRecordId });
      }

      if (candidate.archiveSequence !== rows.length + 1) {
        throw new Error("Checkpoint archive sequence gap or rollback");
      }
      const entries: LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry[] = [
        ...rows.map(row => parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(row.canonical_entry)),
        candidate,
      ];
      const verification = await verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        entries,
        trustedKeys: this.trustedKeys,
      });
      if (!verification.valid) {
        throw new Error("Checkpoint archive chain verification failed: " + verification.errors.join(", "));
      }

      this.database.prepare(
        "INSERT INTO lottery_evidence_capture_checkpoint_archive (archive_sequence, archive_record_id, canonical_entry) VALUES (?, ?, ?)",
      ).run(candidate.archiveSequence, candidate.record.archiveRecordId, canonicalRecord);
      this.database.exec("COMMIT");
      return Object.freeze({ archiveRecordId: candidate.record.archiveRecordId });
    } catch (error) {
      try { this.database.exec("ROLLBACK"); } catch { /* transaction may already be closed */ }
      throw error;
    } finally {
      this.appendInProgress = false;
    }
  }

  async get(archiveRecordId: string): Promise<string | null> {
    this.ensureOpen();
    const row = this.database.prepare(
      "SELECT canonical_entry FROM lottery_evidence_capture_checkpoint_archive WHERE archive_record_id = ?",
    ).get(archiveRecordId) as { canonical_entry: string } | undefined;
    return row?.canonical_entry ?? null;
  }

  async list(): Promise<readonly string[]> {
    this.ensureOpen();
    const rows = this.database.prepare(
      "SELECT archive_record_id FROM lottery_evidence_capture_checkpoint_archive ORDER BY archive_sequence ASC",
    ).all() as unknown as Array<{ archive_record_id: string }>;
    return Object.freeze(rows.map(row => row.archive_record_id));
  }

  close(): void {
    if (this.closed) return;
    if (this.appendInProgress) throw new Error("Cannot close checkpoint archive provider during append");
    this.database.close();
    this.closed = true;
  }
}
