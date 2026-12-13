import { DatabaseSync } from "node:sqlite";
import {
  assertLotteryEvidenceCaptureSqliteFileHeader,
  assertLotteryEvidenceCaptureSqliteSchema,
} from "./LotteryEvidenceCaptureSqliteBootstrapGuard.js";
import type {
  LotteryEvidenceCaptureAttemptLedger,
  LotteryEvidenceCaptureAttemptRecord,
  LotteryEvidenceCaptureAttemptReservation,
} from "./LotteryEvidenceCaptureAttemptLedger.js";
import {
  assertLotteryEvidenceCaptureAttemptTransition,
  validateLotteryEvidenceCaptureAttemptIdentity,
  validateLotteryEvidenceCaptureAttemptStorage,
} from "./LotteryEvidenceCaptureAttemptLedger.js";
import type { LotteryEvidenceCaptureManifest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureManifestContracts.js";
import {
  constructLotteryEvidenceCaptureProtectedAdapter,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import {
  canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath,
  isSameLotteryEvidenceCaptureQuiescenceDatabaseFile,
} from "./LotteryEvidenceCaptureQuiescenceCoordinator.js";

interface AttemptRow {
  capture_attempt_id: string;
  request_id: string;
  request_fingerprint: string;
  status: "reserved" | "stored" | "audited";
  revision: number;
  reserved_at: string;
  manifest_json: string | null;
  content_hash: string | null;
  storage_key: string | null;
  stored_at: string | null;
  audited_at: string | null;
  lease_owner: string;
  lease_token: string;
  lease_expires_at: string;
}

function parseTimestamp(value: string, field: string): number {
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed))
    throw new Error(field + " must be a valid timestamp");
  return parsed;
}

function parseRow(row: AttemptRow): LotteryEvidenceCaptureAttemptRecord {
  return {
    captureAttemptId: row.capture_attempt_id,
    requestId: row.request_id,
    requestFingerprint: row.request_fingerprint,
    status: row.status,
    revision: row.revision,
    reservedAt: row.reserved_at,
    ...(row.manifest_json
      ? {
          manifest: JSON.parse(
            row.manifest_json,
          ) as LotteryEvidenceCaptureManifest,
        }
      : {}),
    ...(row.content_hash ? { contentHash: row.content_hash } : {}),
    ...(row.storage_key ? { storageKey: row.storage_key } : {}),
    ...(row.stored_at ? { storedAt: row.stored_at } : {}),
    ...(row.audited_at ? { auditedAt: row.audited_at } : {}),
    leaseOwner: row.lease_owner,
    leaseToken: row.lease_token,
    leaseExpiresAt: row.lease_expires_at,
  };
}

/**
 * Durable, single-host attempt ledger.
 *
 * All workers on one host must share the same persistent database file.
 * SQLite WAL and BEGIN IMMEDIATE serialize claims and CAS transitions.
 * This adapter is not a multi-host/distributed locking solution.
 */
export class SqliteLotteryEvidenceCaptureAttemptLedger implements LotteryEvidenceCaptureAttemptLedger {
  private readonly database: DatabaseSync;
  private readonly coordinator: LotteryEvidenceCaptureQuiescenceCoordinatorDependency["coordinator"];
  private closed = false;

  constructor(
    databasePath: string,
    dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
  ) {
    this.database = constructLotteryEvidenceCaptureProtectedAdapter({
      dependency,
      participantId: "attempt.bootstrap",
      construct: () => {
        if (!databasePath.trim() || databasePath === ":memory:") {
          throw new Error(
            "Evidence capture attempt ledger requires a persistent SQLite path",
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
            "Evidence capture attempt ledger and quiescence coordinator require distinct database paths",
          );
        }
        assertLotteryEvidenceCaptureSqliteFileHeader(canonicalPath);
        const database = new DatabaseSync(canonicalPath);
        try {
          assertLotteryEvidenceCaptureSqliteSchema(database, "Attempt ledger", [
            {
              name: "lottery_evidence_capture_attempts",
              required: true,
              columns: {
                capture_attempt_id: "TEXT",
                request_id: "TEXT",
                request_fingerprint: "TEXT",
                status: "TEXT",
                revision: "INTEGER",
                reserved_at: "TEXT",
                manifest_json: "TEXT",
                content_hash: "TEXT",
                storage_key: "TEXT",
                stored_at: "TEXT",
                audited_at: "TEXT",
                lease_owner: "TEXT",
                lease_token: "TEXT",
                lease_expires_at: "TEXT",
              },
            },
          ]);
          database.exec("PRAGMA journal_mode = WAL");
          database.exec("PRAGMA synchronous = FULL");
          database.exec("PRAGMA busy_timeout = 5000");
          database.exec(`
      CREATE TABLE IF NOT EXISTS lottery_evidence_capture_attempts (
        capture_attempt_id TEXT PRIMARY KEY,
        request_id TEXT NOT NULL,
        request_fingerprint TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('reserved', 'stored', 'audited')),
        revision INTEGER NOT NULL CHECK (revision >= 1),
        reserved_at TEXT NOT NULL,
        manifest_json TEXT,
        content_hash TEXT,
        storage_key TEXT,
        stored_at TEXT,
        audited_at TEXT,
        lease_owner TEXT NOT NULL,
        lease_token TEXT NOT NULL,
        lease_expires_at TEXT NOT NULL,
        CHECK (
          (status = 'reserved' AND manifest_json IS NULL AND content_hash IS NULL AND storage_key IS NULL AND stored_at IS NULL AND audited_at IS NULL)
          OR (status = 'stored' AND manifest_json IS NOT NULL AND content_hash IS NOT NULL AND storage_key IS NOT NULL AND stored_at IS NOT NULL AND audited_at IS NULL)
          OR (status = 'audited' AND manifest_json IS NOT NULL AND content_hash IS NOT NULL AND storage_key IS NOT NULL AND stored_at IS NOT NULL AND audited_at IS NOT NULL)
        )
      )
    `);
          database.exec(`
      CREATE INDEX IF NOT EXISTS idx_lottery_evidence_attempt_lease
      ON lottery_evidence_capture_attempts(status, lease_expires_at)
    `);
          return database;
        } catch (error) {
          try {
            database.close();
          } catch (closeError) {
            throw new AggregateError(
              [error, closeError],
              "Evidence capture attempt ledger bootstrap failed and its SQLite connection could not be closed",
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
    if (this.closed)
      throw new Error("Evidence capture attempt ledger is closed");
  }

  private transaction<T>(work: () => T): T {
    this.ensureOpen();
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const result = work();
      this.database.exec("COMMIT");
      return result;
    } catch (error) {
      this.database.exec("ROLLBACK");
      throw error;
    }
  }

  private read(
    captureAttemptId: string,
  ): LotteryEvidenceCaptureAttemptRecord | null {
    const row = this.database
      .prepare(
        "SELECT * FROM lottery_evidence_capture_attempts WHERE capture_attempt_id = ?",
      )
      .get(captureAttemptId) as unknown as AttemptRow | undefined;
    return row ? parseRow(row) : null;
  }

  async reserve(input: {
    readonly captureAttemptId: string;
    readonly requestId: string;
    readonly requestFingerprint: string;
    readonly reservedAt: string;
    readonly leaseOwner: string;
    readonly leaseToken: string;
    readonly leaseExpiresAt: string;
  }): Promise<LotteryEvidenceCaptureAttemptReservation> {
    validateLotteryEvidenceCaptureAttemptIdentity(input);
    if (!input.leaseOwner.trim() || !input.leaseToken.trim())
      throw new Error("Lease owner and token are required");
    const now = parseTimestamp(input.reservedAt, "reservedAt");
    const expiry = parseTimestamp(input.leaseExpiresAt, "leaseExpiresAt");
    if (expiry <= now)
      throw new Error("leaseExpiresAt must be later than reservedAt");

    return this.coordinator.runParticipant("attempt.reserve", () =>
      this.transaction(() => {
        const current = this.read(input.captureAttemptId);
        if (!current) {
          this.database
            .prepare(
              `
          INSERT INTO lottery_evidence_capture_attempts (
            capture_attempt_id, request_id, request_fingerprint, status, revision,
            reserved_at, lease_owner, lease_token, lease_expires_at
          ) VALUES (?, ?, ?, 'reserved', 1, ?, ?, ?, ?)
        `,
            )
            .run(
              input.captureAttemptId,
              input.requestId,
              input.requestFingerprint,
              input.reservedAt,
              input.leaseOwner,
              input.leaseToken,
              input.leaseExpiresAt,
            );
          return {
            disposition: "acquired",
            record: this.read(input.captureAttemptId)!,
          };
        }
        if (
          current.requestId !== input.requestId ||
          current.requestFingerprint !== input.requestFingerprint
        ) {
          return { disposition: "conflict", record: current };
        }
        if (current.status === "audited")
          return { disposition: "completed", record: current };
        if (
          parseTimestamp(current.leaseExpiresAt, "stored leaseExpiresAt") > now
        ) {
          return { disposition: "in_progress", record: current };
        }
        this.database
          .prepare(
            `
        UPDATE lottery_evidence_capture_attempts
        SET revision = revision + 1, lease_owner = ?, lease_token = ?, lease_expires_at = ?
        WHERE capture_attempt_id = ? AND revision = ? AND lease_token = ?
      `,
          )
          .run(
            input.leaseOwner,
            input.leaseToken,
            input.leaseExpiresAt,
            input.captureAttemptId,
            current.revision,
            current.leaseToken,
          );
        const reclaimed = this.read(input.captureAttemptId)!;
        return reclaimed.revision === current.revision + 1
          ? { disposition: "acquired", record: reclaimed }
          : { disposition: "conflict", record: reclaimed };
      }),
    );
  }

  async renewLease(input: {
    readonly captureAttemptId: string;
    readonly expectedRevision: number;
    readonly leaseToken: string;
    readonly renewedAt: string;
    readonly leaseExpiresAt: string;
  }): Promise<
    | {
        readonly disposition: "advanced";
        readonly record: LotteryEvidenceCaptureAttemptRecord;
      }
    | {
        readonly disposition: "conflict";
        readonly record: LotteryEvidenceCaptureAttemptRecord;
      }
  > {
    const now = parseTimestamp(input.renewedAt, "renewedAt");
    const expiry = parseTimestamp(input.leaseExpiresAt, "leaseExpiresAt");
    if (expiry <= now)
      throw new Error("leaseExpiresAt must be later than renewedAt");
    return this.coordinator.runParticipant("attempt.renew", () =>
      this.transaction(() => {
        const current = this.read(input.captureAttemptId);
        if (!current)
          throw new Error("Evidence capture attempt does not exist");
        if (
          current.revision !== input.expectedRevision ||
          current.leaseToken !== input.leaseToken ||
          current.status === "audited" ||
          parseTimestamp(current.leaseExpiresAt, "leaseExpiresAt") <= now ||
          expiry <= parseTimestamp(current.leaseExpiresAt, "leaseExpiresAt")
        ) {
          return { disposition: "conflict", record: current };
        }
        this.database
          .prepare(
            `
        UPDATE lottery_evidence_capture_attempts SET lease_expires_at = ?
        WHERE capture_attempt_id = ? AND revision = ? AND lease_token = ?
      `,
          )
          .run(
            input.leaseExpiresAt,
            input.captureAttemptId,
            input.expectedRevision,
            input.leaseToken,
          );
        return {
          disposition: "advanced",
          record: this.read(input.captureAttemptId)!,
        };
      }),
    );
  }

  async markStored(input: {
    readonly captureAttemptId: string;
    readonly expectedRevision: number;
    readonly leaseToken: string;
    readonly contentHash: string;
    readonly storageKey: string;
    readonly manifest: LotteryEvidenceCaptureManifest;
    readonly storedAt: string;
  }): Promise<
    | {
        readonly disposition: "advanced" | "already_applied";
        readonly record: LotteryEvidenceCaptureAttemptRecord;
      }
    | {
        readonly disposition: "conflict";
        readonly record: LotteryEvidenceCaptureAttemptRecord;
      }
  > {
    validateLotteryEvidenceCaptureAttemptStorage(
      input.contentHash,
      input.storageKey,
    );
    parseTimestamp(input.storedAt, "storedAt");
    if (
      input.manifest.contentHash !== input.contentHash ||
      input.manifest.requestId.trim().length === 0 ||
      input.manifest.captureId !== input.captureAttemptId
    ) {
      throw new Error(
        "Stored manifest identity must match the attempt and content hash",
      );
    }
    return this.coordinator.runParticipant("attempt.mark-stored", () =>
      this.transaction(() => {
        const current = this.read(input.captureAttemptId);
        if (!current)
          throw new Error("Evidence capture attempt does not exist");
        if (current.status === "stored" || current.status === "audited") {
          const identical =
            current.contentHash === input.contentHash &&
            current.storageKey === input.storageKey &&
            current.storedAt === input.storedAt &&
            JSON.stringify(current.manifest) === JSON.stringify(input.manifest);
          return {
            disposition: identical ? "already_applied" : "conflict",
            record: current,
          };
        }
        if (input.manifest.requestId !== current.requestId) {
          throw new Error(
            "Stored manifest requestId must match the reserved request",
          );
        }
        if (
          current.status !== "reserved" ||
          current.revision !== input.expectedRevision ||
          current.leaseToken !== input.leaseToken ||
          parseTimestamp(current.leaseExpiresAt, "leaseExpiresAt") <=
            parseTimestamp(input.storedAt, "storedAt")
        ) {
          return { disposition: "conflict", record: current };
        }
        assertLotteryEvidenceCaptureAttemptTransition(current.status, "stored");
        this.database
          .prepare(
            `
        UPDATE lottery_evidence_capture_attempts
        SET status = 'stored', revision = revision + 1, manifest_json = ?,
            content_hash = ?, storage_key = ?, stored_at = ?
        WHERE capture_attempt_id = ? AND status = 'reserved' AND revision = ? AND lease_token = ?
      `,
          )
          .run(
            JSON.stringify(input.manifest),
            input.contentHash,
            input.storageKey,
            input.storedAt,
            input.captureAttemptId,
            input.expectedRevision,
            input.leaseToken,
          );
        const updated = this.read(input.captureAttemptId)!;
        return updated.status === "stored" &&
          updated.revision === input.expectedRevision + 1
          ? { disposition: "advanced", record: updated }
          : { disposition: "conflict", record: updated };
      }),
    );
  }

  async markAudited(input: {
    readonly captureAttemptId: string;
    readonly expectedRevision: number;
    readonly leaseToken: string;
    readonly auditedAt: string;
  }): Promise<
    | {
        readonly disposition: "advanced" | "already_applied";
        readonly record: LotteryEvidenceCaptureAttemptRecord;
      }
    | {
        readonly disposition: "conflict";
        readonly record: LotteryEvidenceCaptureAttemptRecord;
      }
  > {
    parseTimestamp(input.auditedAt, "auditedAt");
    return this.coordinator.runParticipant("attempt.mark-audited", () =>
      this.transaction(() => {
        const current = this.read(input.captureAttemptId);
        if (!current)
          throw new Error("Evidence capture attempt does not exist");
        if (current.status === "audited") {
          return {
            disposition:
              current.auditedAt === input.auditedAt
                ? "already_applied"
                : "conflict",
            record: current,
          };
        }
        if (
          current.status !== "stored" ||
          current.revision !== input.expectedRevision ||
          current.leaseToken !== input.leaseToken ||
          parseTimestamp(current.leaseExpiresAt, "leaseExpiresAt") <=
            parseTimestamp(input.auditedAt, "auditedAt")
        ) {
          return { disposition: "conflict", record: current };
        }
        assertLotteryEvidenceCaptureAttemptTransition(
          current.status,
          "audited",
        );
        this.database
          .prepare(
            `
        UPDATE lottery_evidence_capture_attempts
        SET status = 'audited', revision = revision + 1, audited_at = ?
        WHERE capture_attempt_id = ? AND status = 'stored' AND revision = ? AND lease_token = ?
      `,
          )
          .run(
            input.auditedAt,
            input.captureAttemptId,
            input.expectedRevision,
            input.leaseToken,
          );
        const updated = this.read(input.captureAttemptId)!;
        return updated.status === "audited" &&
          updated.revision === input.expectedRevision + 1
          ? { disposition: "advanced", record: updated }
          : { disposition: "conflict", record: updated };
      }),
    );
  }

  async get(
    captureAttemptId: string,
  ): Promise<LotteryEvidenceCaptureAttemptRecord | null> {
    this.ensureOpen();
    return this.read(captureAttemptId);
  }

  async listAll(): Promise<readonly LotteryEvidenceCaptureAttemptRecord[]> {
    this.ensureOpen();
    const rows = this.database
      .prepare(
        "SELECT * FROM lottery_evidence_capture_attempts ORDER BY capture_attempt_id ASC",
      )
      .all() as unknown as AttemptRow[];
    return rows.map(parseRow);
  }

  close(): void {
    if (this.closed) return;
    this.database.close();
    this.closed = true;
  }
}
