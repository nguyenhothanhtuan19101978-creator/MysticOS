import { DatabaseSync } from "node:sqlite";
import type {
  LotteryEvidenceCaptureRecoveryActivationStore,
  LotteryEvidenceCaptureRecoveryLiveStatePointer,
} from "./LotteryEvidenceCaptureRecoveryActivation.js";
import {
  canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath,
  isSameLotteryEvidenceCaptureQuiescenceDatabaseFile,
} from "./LotteryEvidenceCaptureQuiescenceCoordinator.js";
import {
  constructLotteryEvidenceCaptureProtectedAdapter,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";

interface LivePointerRow {
  readonly generation: number;
  readonly activation_id: string;
  readonly payload_digest: string;
  readonly audit_store_id: string;
  readonly archive_store_id: string;
}

/**
 * Durable local activation-pointer store.
 *
 * SQLite BEGIN IMMEDIATE serializes competing writers across connections and
 * processes using this database file. The single pointer update is committed
 * atomically. This is local crash durability, not independent custody or WORM.
 */
export class SqliteLotteryEvidenceCaptureRecoveryActivationStore implements LotteryEvidenceCaptureRecoveryActivationStore {
  private readonly database: DatabaseSync;
  private readonly coordinator: LotteryEvidenceCaptureQuiescenceCoordinatorDependency["coordinator"];
  private closed = false;

  constructor(
    databasePath: string,
    dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
  ) {
    this.database = constructLotteryEvidenceCaptureProtectedAdapter({
      dependency,
      participantId: "activation.bootstrap",
      construct: () => {
        if (!databasePath.trim() || databasePath === ":memory:") {
          throw new Error(
            "Recovery activation store requires a persistent SQLite path",
          );
        }
        const canonicalDatabasePath =
          canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath(
            databasePath,
          );
        if (
          canonicalDatabasePath === dependency.databasePath ||
          isSameLotteryEvidenceCaptureQuiescenceDatabaseFile(
            canonicalDatabasePath,
            dependency.databasePath,
          )
        ) {
          throw new Error(
            "Recovery activation store and quiescence coordinator require distinct database paths",
          );
        }

        const database = new DatabaseSync(canonicalDatabasePath);
        try {
          database.exec("PRAGMA journal_mode = WAL");
          database.exec("PRAGMA synchronous = FULL");
          database.exec("PRAGMA busy_timeout = 5000");
          database.exec(`
      CREATE TABLE IF NOT EXISTS lottery_evidence_capture_recovery_live_pointer (
        singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
        generation INTEGER NOT NULL CHECK (generation >= 1),
        activation_id TEXT NOT NULL,
        payload_digest TEXT NOT NULL,
        audit_store_id TEXT NOT NULL,
        archive_store_id TEXT NOT NULL,
        CHECK (length(activation_id) BETWEEN 1 AND 128),
        CHECK (length(audit_store_id) BETWEEN 1 AND 128),
        CHECK (length(archive_store_id) BETWEEN 1 AND 128),
        CHECK (audit_store_id <> archive_store_id),
        CHECK (length(payload_digest) = 64)
      )
    `);
          return database;
        } catch (error) {
          try {
            database.close();
          } catch (closeError) {
            throw new AggregateError(
              [error, closeError],
              "Recovery activation store bootstrap failed and its SQLite connection could not be closed",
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
    if (this.closed) throw new Error("Recovery activation store is closed");
  }

  async readCurrent(): Promise<LotteryEvidenceCaptureRecoveryLiveStatePointer | null> {
    this.ensureOpen();
    const row = this.database
      .prepare(
        "SELECT generation, activation_id, payload_digest, audit_store_id, archive_store_id " +
          "FROM lottery_evidence_capture_recovery_live_pointer WHERE singleton_id = 1",
      )
      .get() as unknown as LivePointerRow | undefined;
    if (!row) return null;

    const pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer =
      Object.freeze({
        generation: row.generation,
        activationId: row.activation_id,
        payloadDigest: row.payload_digest,
        auditStoreId: row.audit_store_id,
        archiveStoreId: row.archive_store_id,
      });
    if (!isValidPointer(pointer)) {
      throw new Error("Persisted recovery live-state pointer is malformed");
    }
    return pointer;
  }

  async compareAndSwap(input: {
    readonly expectedGeneration: number;
    readonly next: LotteryEvidenceCaptureRecoveryLiveStatePointer;
  }): Promise<boolean> {
    this.ensureOpen();
    if (
      !Number.isSafeInteger(input.expectedGeneration) ||
      input.expectedGeneration < 0 ||
      !isValidPointer(input.next) ||
      input.next.generation !== input.expectedGeneration + 1
    ) {
      throw new Error("Recovery activation CAS request is malformed");
    }

    return this.coordinator.runSynchronousParticipant("activation.cas", () => {
      this.database.exec("BEGIN IMMEDIATE");
      try {
        const row = this.database
          .prepare(
            "SELECT generation FROM lottery_evidence_capture_recovery_live_pointer WHERE singleton_id = 1",
          )
          .get() as { generation: number } | undefined;
        const actualGeneration = row?.generation ?? 0;
        if (actualGeneration !== input.expectedGeneration) {
          this.database.exec("ROLLBACK");
          return false;
        }

        if (actualGeneration === 0) {
          this.database
            .prepare(
              "INSERT INTO lottery_evidence_capture_recovery_live_pointer " +
                "(singleton_id, generation, activation_id, payload_digest, audit_store_id, archive_store_id) " +
                "VALUES (1, ?, ?, ?, ?, ?)",
            )
            .run(
              input.next.generation,
              input.next.activationId,
              input.next.payloadDigest,
              input.next.auditStoreId,
              input.next.archiveStoreId,
            );
        } else {
          this.database
            .prepare(
              "UPDATE lottery_evidence_capture_recovery_live_pointer SET " +
                "generation = ?, activation_id = ?, payload_digest = ?, audit_store_id = ?, archive_store_id = ? " +
                "WHERE singleton_id = 1 AND generation = ?",
            )
            .run(
              input.next.generation,
              input.next.activationId,
              input.next.payloadDigest,
              input.next.auditStoreId,
              input.next.archiveStoreId,
              input.expectedGeneration,
            );
        }
        this.database.exec("COMMIT");
        return true;
      } catch (error) {
        try {
          this.database.exec("ROLLBACK");
        } catch {
          /* transaction may already be closed */
        }
        throw error;
      }
    });
  }

  close(): void {
    if (this.closed) return;
    this.database.close();
    this.closed = true;
  }
}

function isValidPointer(
  value: LotteryEvidenceCaptureRecoveryLiveStatePointer,
): boolean {
  const keys = Object.keys(value).sort();
  const expected = [
    "activationId",
    "archiveStoreId",
    "auditStoreId",
    "generation",
    "payloadDigest",
  ];
  return (
    keys.length === expected.length &&
    keys.every((key, index) => key === expected[index]) &&
    Number.isSafeInteger(value.generation) &&
    value.generation >= 1 &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value.activationId) &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value.auditStoreId) &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value.archiveStoreId) &&
    value.auditStoreId !== value.archiveStoreId &&
    /^[a-f0-9]{64}$/.test(value.payloadDigest)
  );
}
