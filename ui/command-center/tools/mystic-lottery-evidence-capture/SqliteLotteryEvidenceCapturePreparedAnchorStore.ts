import { DatabaseSync } from "node:sqlite";
import { parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement } from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import type {
  LotteryEvidenceCapturePreparedAnchor,
  LotteryEvidenceCapturePreparedAnchorStore,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancement.js";
import {
  constructLotteryEvidenceCaptureProtectedAdapter,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import {
  canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath,
  isSameLotteryEvidenceCaptureQuiescenceDatabaseFile,
} from "./LotteryEvidenceCaptureQuiescenceCoordinator.js";

interface PreparedAnchorRow {
  readonly expected_previous_sequence: number;
  readonly expected_previous_digest: string | null;
  readonly canonical_statement: string;
}

/**
 * Durable local crash-recovery journal for exact prepared anchor bytes.
 * This SQLite file is in the local mutable trust domain and is NOT the anchor,
 * a monotonic authority, WORM storage, or independent custody.
 */
export class SqliteLotteryEvidenceCapturePreparedAnchorStore implements LotteryEvidenceCapturePreparedAnchorStore {
  private readonly database: DatabaseSync;
  private readonly coordinator: LotteryEvidenceCaptureQuiescenceCoordinatorDependency["coordinator"];
  private closed = false;

  constructor(
    databasePath: string,
    dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
  ) {
    this.database = constructLotteryEvidenceCaptureProtectedAdapter({
      dependency,
      participantId: "anchor.prepared.bootstrap",
      construct: () => {
        if (!databasePath.trim() || databasePath === ":memory:") {
          throw new Error(
            "Prepared anchor store requires a persistent SQLite path",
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
            "Prepared anchor store and quiescence coordinator require distinct database paths",
          );
        }
        const database = new DatabaseSync(canonicalPath);
        try {
          database.exec("PRAGMA journal_mode = WAL");
          database.exec("PRAGMA synchronous = FULL");
          database.exec("PRAGMA busy_timeout = 5000");
          database.exec(`
      CREATE TABLE IF NOT EXISTS lottery_evidence_capture_prepared_anchor (
        singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
        expected_previous_sequence INTEGER NOT NULL CHECK (expected_previous_sequence >= 0),
        expected_previous_digest TEXT,
        canonical_statement TEXT NOT NULL
      )
    `);
          return database;
        } catch (error) {
          try {
            database.close();
          } catch (closeError) {
            throw new AggregateError(
              [error, closeError],
              "Prepared anchor store bootstrap failed and its SQLite connection could not be closed",
              { cause: closeError },
            );
          }
          throw error;
        }
      },
    });
    this.coordinator = dependency.coordinator;
  }

  private ensureOpen(): void {
    if (this.closed) throw new Error("Prepared anchor store is closed");
  }

  async readPrepared(): Promise<LotteryEvidenceCapturePreparedAnchor | null> {
    this.ensureOpen();
    const row = this.database
      .prepare(
        "SELECT expected_previous_sequence, expected_previous_digest, canonical_statement FROM lottery_evidence_capture_prepared_anchor WHERE singleton_id = 1",
      )
      .get() as unknown as PreparedAnchorRow | undefined;
    return row
      ? Object.freeze({
          expectedPreviousSequence: row.expected_previous_sequence,
          expectedPreviousDigest: row.expected_previous_digest,
          canonicalStatement: row.canonical_statement,
        })
      : null;
  }

  async persistPrepared(
    prepared: LotteryEvidenceCapturePreparedAnchor,
  ): Promise<void> {
    return this.coordinator.runParticipant(
      "anchor.prepared.persist",
      async () => {
        this.ensureOpen();
        if (
          !Number.isSafeInteger(prepared.expectedPreviousSequence) ||
          prepared.expectedPreviousSequence < 0 ||
          (prepared.expectedPreviousDigest !== null &&
            !/^[a-f0-9]{64}$/.test(prepared.expectedPreviousDigest))
        ) {
          throw new Error("Prepared anchor CAS base is malformed");
        }
        const statement =
          parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
            prepared.canonicalStatement,
          );
        if (
          statement.anchorSequence !== prepared.expectedPreviousSequence + 1 ||
          statement.previousAnchorDigest !== prepared.expectedPreviousDigest
        ) {
          throw new Error(
            "Prepared anchor statement does not match its CAS base",
          );
        }

        this.database.exec("BEGIN IMMEDIATE");
        try {
          const existing = this.database
            .prepare(
              "SELECT expected_previous_sequence, expected_previous_digest, canonical_statement FROM lottery_evidence_capture_prepared_anchor WHERE singleton_id = 1",
            )
            .get() as unknown as PreparedAnchorRow | undefined;
          if (existing) {
            if (
              existing.expected_previous_sequence !==
                prepared.expectedPreviousSequence ||
              existing.expected_previous_digest !==
                prepared.expectedPreviousDigest ||
              existing.canonical_statement !== prepared.canonicalStatement
            ) {
              throw new Error(
                "A different prepared anchor is already persisted",
              );
            }
            this.database.exec("COMMIT");
            return;
          }
          this.database
            .prepare(
              "INSERT INTO lottery_evidence_capture_prepared_anchor (singleton_id, expected_previous_sequence, expected_previous_digest, canonical_statement) VALUES (1, ?, ?, ?)",
            )
            .run(
              prepared.expectedPreviousSequence,
              prepared.expectedPreviousDigest,
              prepared.canonicalStatement,
            );
          this.database.exec("COMMIT");
        } catch (error) {
          try {
            this.database.exec("ROLLBACK");
          } catch {
            /* transaction may already be closed */
          }
          throw error;
        }
      },
    );
  }

  async clearPrepared(expectedCanonicalStatement: string): Promise<void> {
    return this.coordinator.runParticipant(
      "anchor.prepared.clear",
      async () => {
        this.ensureOpen();
        this.database.exec("BEGIN IMMEDIATE");
        try {
          const existing = this.database
            .prepare(
              "SELECT canonical_statement FROM lottery_evidence_capture_prepared_anchor WHERE singleton_id = 1",
            )
            .get() as { canonical_statement: string } | undefined;
          if (
            !existing ||
            existing.canonical_statement !== expectedCanonicalStatement
          ) {
            throw new Error(
              "Prepared anchor clear does not match the persisted statement",
            );
          }
          this.database
            .prepare(
              "DELETE FROM lottery_evidence_capture_prepared_anchor WHERE singleton_id = 1",
            )
            .run();
          this.database.exec("COMMIT");
        } catch (error) {
          try {
            this.database.exec("ROLLBACK");
          } catch {
            /* transaction may already be closed */
          }
          throw error;
        }
      },
    );
  }

  close(): void {
    if (this.closed) return;
    this.database.close();
    this.closed = true;
  }
}
