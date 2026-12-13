import { createHash, type KeyObject } from "node:crypto";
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
import {
  createLotteryEvidenceCaptureAuditCheckpoint,
  createLotteryEvidenceCaptureAuditMerkleRoot,
  verifyLotteryEvidenceCaptureAuditCheckpointSignature,
  type LotteryEvidenceCaptureAuditCheckpoint,
} from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import type { LotteryEvidenceCaptureAuditSink } from "./LotteryEvidenceCaptureWorker.js";
import {
  parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import type {
  LotteryEvidenceCaptureAuditCheckpointArchiveReader,
  LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";

export interface LotteryEvidenceCaptureAuditCheckpointBatchOptions {
  /** Create a signed checkpoint after each complete batch. */
  readonly batchSize: number;
  /** Runtime-only signing key. It is never persisted in SQLite. */
  readonly privateKey: KeyObject;
  readonly now: () => Date;
}

type LotteryEvidenceCaptureAuditEvent = Parameters<
  LotteryEvidenceCaptureAuditSink["append"]
>[0];

interface AuditRow {
  idempotency_key: string;
  event_json: string;
  appended_at: string;
}

interface ChainRow {
  sequence: number;
  idempotency_key: string;
  event_hash: string;
  previous_chain_hash: string;
  chain_hash: string;
  algorithm_version: number;
}

const CHAIN_ALGORITHM_VERSION = 1;
const GENESIS_HASH = "0".repeat(64);

function canonicalJson(value: unknown): string {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value))
      throw new Error("Audit event contains a non-finite number");
    return JSON.stringify(value);
  }
  if (Array.isArray(value))
    return "[" + value.map(canonicalJson).join(",") + "]";
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));
    return (
      "{" +
      entries
        .map(([key, entry]) => JSON.stringify(key) + ":" + canonicalJson(entry))
        .join(",") +
      "}"
    );
  }
  throw new Error("Audit event contains a non-JSON value");
}

function isConsistentAuditEvent(
  value: unknown,
  idempotencyKey: string,
  eventType: string | null,
): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const event = value as Record<string, unknown>;
  const manifest = event.manifest;
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest))
    return false;
  const details = manifest as Record<string, unknown>;
  const contentHash = event.contentHash;
  if (typeof contentHash !== "string") return false;
  const digest = /^sha256:([a-f0-9]{64})$/.exec(contentHash)?.[1];
  if (!digest) return false;
  return (
    event.idempotencyKey === idempotencyKey &&
    event.eventType === eventType &&
    event.eventType === "lottery.evidence_capture.stored" &&
    event.captureId === idempotencyKey &&
    event.captureId === details.captureId &&
    event.requestId === details.requestId &&
    event.sourceRecordId === details.sourceRecordId &&
    event.sourceRecordId === "sha256-" + digest &&
    details.contentHash === contentHash &&
    event.storageKey === "sha256/" + digest.slice(0, 2) + "/" + digest &&
    typeof event.occurredAt === "string" &&
    Number.isFinite(Date.parse(event.occurredAt))
  );
}
function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function calculateChainHash(input: {
  readonly sequence: number;
  readonly idempotencyKey: string;
  readonly eventHash: string;
  readonly previousChainHash: string;
  readonly algorithmVersion: number;
}): string {
  return sha256(
    canonicalJson({
      domain: "mystic-lottery-evidence-audit-chain",
      algorithmVersion: input.algorithmVersion,
      sequence: input.sequence,
      idempotencyKey: input.idempotencyKey,
      eventHash: input.eventHash,
      previousChainHash: input.previousChainHash,
    }),
  );
}

export interface LotteryEvidenceCaptureAuditCheckpointVerification {
  readonly valid: boolean;
  readonly signatureValid: boolean;
  readonly chainValid: boolean;
  readonly matches: boolean;
  readonly errors: readonly string[];
}

export interface LotteryEvidenceCaptureAuditChainVerification {
  readonly valid: boolean;
  readonly verifiedEventCount: number;
  readonly headSequence: number;
  readonly headHash: string;
  readonly errors: readonly string[];
}

function backfillMissingChainRows(
  database: DatabaseSync,
  allowLegacyBackfill: boolean,
): void {
  database.exec("BEGIN IMMEDIATE");
  try {
    const chainCount = (
      database
        .prepare(
          "SELECT COUNT(*) AS count FROM lottery_evidence_capture_audit_chain",
        )
        .get() as { count: number }
    ).count;
    const rows = database
      .prepare(
        "SELECT idempotency_key, event_json, appended_at FROM lottery_evidence_capture_audit_events ORDER BY appended_at, idempotency_key",
      )
      .all() as unknown as AuditRow[];
    // Backfill only a truly legacy empty chain. Never silently repair a
    // partially populated chain because that could conceal deleted evidence.
    if (!allowLegacyBackfill || chainCount !== 0 || rows.length === 0) {
      database.exec("COMMIT");
      return;
    }
    let previousHash = GENESIS_HASH;
    let sequence = 0;
    for (const row of rows) {
      sequence += 1;
      const existing = database
        .prepare(
          "SELECT sequence, event_hash, previous_chain_hash, chain_hash, algorithm_version FROM lottery_evidence_capture_audit_chain WHERE idempotency_key = ?",
        )
        .get(row.idempotency_key) as unknown as ChainRow | undefined;
      const eventHash = sha256(row.event_json);
      const chainHash = calculateChainHash({
        sequence,
        idempotencyKey: row.idempotency_key,
        eventHash,
        previousChainHash: previousHash,
        algorithmVersion: CHAIN_ALGORITHM_VERSION,
      });
      if (!existing) {
        database
          .prepare(
            "INSERT INTO lottery_evidence_capture_audit_chain (sequence, idempotency_key, event_hash, previous_chain_hash, chain_hash, algorithm_version) VALUES (?, ?, ?, ?, ?, ?)",
          )
          .run(
            sequence,
            row.idempotency_key,
            eventHash,
            previousHash,
            chainHash,
            CHAIN_ALGORITHM_VERSION,
          );
      } else if (
        existing.sequence !== sequence ||
        existing.event_hash !== eventHash ||
        existing.previous_chain_hash !== previousHash ||
        existing.chain_hash !== chainHash ||
        existing.algorithm_version !== CHAIN_ALGORITHM_VERSION
      ) {
        // Existing chain state is preserved. Verification reports the tampering;
        // migration must not silently repair or rewrite established hashes.
        break;
      }
      previousHash = existing?.chain_hash ?? chainHash;
    }
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

/**
 * Durable, append-only, single-host audit sink.
 *
 * SQLite WAL + FULL synchronous commits, unique idempotency, and a chronological
 * hash chain committed atomically with each event. UPDATE and DELETE are rejected
 * by triggers. A privileged actor can still rewrite the entire DB and
 * recompute the chain; independently retained signed Merkle checkpoints detect
 * changes to previously checkpointed history, provided the signing key and
 * checkpoint archive are controlled outside this database trust domain.
 */
export class SqliteLotteryEvidenceCaptureAuditSink implements LotteryEvidenceCaptureAuditSink {
  private readonly checkpointBatchOptions?: LotteryEvidenceCaptureAuditCheckpointBatchOptions;
  private readonly database: DatabaseSync;
  private readonly coordinator: LotteryEvidenceCaptureQuiescenceCoordinatorDependency["coordinator"];
  private closed = false;

  constructor(
    databasePath: string,
    dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
    checkpointBatchOptions?: LotteryEvidenceCaptureAuditCheckpointBatchOptions,
  ) {
    this.checkpointBatchOptions = checkpointBatchOptions;
    this.database = constructLotteryEvidenceCaptureProtectedAdapter({
      dependency,
      participantId: "audit.bootstrap",
      construct: () => {
        if (!databasePath.trim() || databasePath === ":memory:") {
          throw new Error(
            "Evidence capture audit sink requires a persistent SQLite path",
          );
        }
        if (
          checkpointBatchOptions &&
          (!Number.isSafeInteger(checkpointBatchOptions.batchSize) ||
            checkpointBatchOptions.batchSize < 1)
        ) {
          throw new Error(
            "Checkpoint batch size must be a positive safe integer",
          );
        }
        if (
          checkpointBatchOptions &&
          (checkpointBatchOptions.privateKey.type !== "private" ||
            checkpointBatchOptions.privateKey.asymmetricKeyType !== "ed25519")
        ) {
          throw new Error(
            "Checkpoint batch signing requires an Ed25519 private key",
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
            "Audit sink and quiescence coordinator require distinct database paths",
          );
        }
        assertLotteryEvidenceCaptureSqliteFileHeader(canonicalPath);
        const database = new DatabaseSync(canonicalPath);
        try {
          assertLotteryEvidenceCaptureSqliteSchema(database, "Audit sink", [
            {
              name: "lottery_evidence_capture_audit_events",
              required: true,
              columns: {
                idempotency_key: "TEXT",
                event_type: "TEXT",
                event_json: "TEXT",
                appended_at: "TEXT",
              },
            },
            {
              name: "lottery_evidence_capture_audit_chain",
              required: false,
              columns: {
                sequence: "INTEGER",
                idempotency_key: "TEXT",
                event_hash: "TEXT",
                previous_chain_hash: "TEXT",
                chain_hash: "TEXT",
                algorithm_version: "INTEGER",
              },
            },
            {
              name: "lottery_evidence_capture_audit_checkpoint_outbox",
              required: false,
              columns: {
                checkpoint_sequence: "INTEGER",
                checkpoint_json: "TEXT",
                state: "TEXT",
                archive_entry_json: "TEXT",
                archive_record_id: "TEXT",
                created_at: "TEXT",
              },
            },
          ]);
          database.exec("PRAGMA journal_mode = WAL");
          database.exec("PRAGMA synchronous = FULL");
          database.exec("PRAGMA busy_timeout = 5000");
          database.exec(`
        CREATE TABLE IF NOT EXISTS lottery_evidence_capture_audit_events (
          idempotency_key TEXT PRIMARY KEY NOT NULL,
          event_type TEXT NOT NULL CHECK (event_type = 'lottery.evidence_capture.stored'),
          event_json TEXT NOT NULL,
          appended_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        )
      `);
          database.exec(`
        CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_audit_no_update
        BEFORE UPDATE ON lottery_evidence_capture_audit_events
        BEGIN SELECT RAISE(ABORT, 'evidence audit events are append-only'); END
      `);
          database.exec(`
        CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_audit_no_delete
        BEFORE DELETE ON lottery_evidence_capture_audit_events
        BEGIN SELECT RAISE(ABORT, 'evidence audit events are append-only'); END
      `);
          const chainTableAlreadyExisted = Boolean(
            database
              .prepare(
                "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'lottery_evidence_capture_audit_chain'",
              )
              .get(),
          );
          database.exec(`
        CREATE TABLE IF NOT EXISTS lottery_evidence_capture_audit_chain (
          sequence INTEGER PRIMARY KEY NOT NULL CHECK (sequence > 0),
          idempotency_key TEXT NOT NULL UNIQUE,
          event_hash TEXT NOT NULL,
          previous_chain_hash TEXT NOT NULL,
          chain_hash TEXT NOT NULL UNIQUE,
          algorithm_version INTEGER NOT NULL,
          FOREIGN KEY (idempotency_key) REFERENCES lottery_evidence_capture_audit_events(idempotency_key)
        )
      `);
          database.exec(`
        CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_audit_chain_no_update
        BEFORE UPDATE ON lottery_evidence_capture_audit_chain
        BEGIN SELECT RAISE(ABORT, 'evidence audit chain is append-only'); END
      `);
          database.exec(`
        CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_audit_chain_no_delete
        BEFORE DELETE ON lottery_evidence_capture_audit_chain
        BEGIN SELECT RAISE(ABORT, 'evidence audit chain is append-only'); END
      `);
          database.exec(`
        CREATE TABLE IF NOT EXISTS lottery_evidence_capture_audit_checkpoint_outbox (
          checkpoint_sequence INTEGER PRIMARY KEY NOT NULL CHECK (checkpoint_sequence > 0),
          checkpoint_json TEXT NOT NULL,
          state TEXT NOT NULL CHECK (state IN ('pending', 'prepared', 'archived_verified')),
          archive_entry_json TEXT,
          archive_record_id TEXT,
          created_at TEXT NOT NULL
        )
      `);
          database.exec(`
        CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_checkpoint_outbox_valid_transition
        BEFORE UPDATE ON lottery_evidence_capture_audit_checkpoint_outbox
        WHEN NOT (
          (OLD.state = 'pending' AND NEW.state = 'prepared'
            AND OLD.checkpoint_json = NEW.checkpoint_json AND OLD.created_at = NEW.created_at
            AND OLD.archive_entry_json IS NULL AND OLD.archive_record_id IS NULL
            AND NEW.archive_entry_json IS NOT NULL AND NEW.archive_record_id IS NOT NULL)
          OR
          (OLD.state = 'prepared' AND NEW.state = 'archived_verified'
            AND OLD.checkpoint_json = NEW.checkpoint_json AND OLD.created_at = NEW.created_at
            AND OLD.archive_entry_json = NEW.archive_entry_json
            AND OLD.archive_record_id = NEW.archive_record_id)
        )
        BEGIN SELECT RAISE(ABORT, 'invalid checkpoint outbox state transition'); END
      `);
          database.exec(`
        CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_checkpoint_outbox_no_delete
        BEFORE DELETE ON lottery_evidence_capture_audit_checkpoint_outbox
        BEGIN SELECT RAISE(ABORT, 'checkpoint outbox is append-only'); END
      `);
          backfillMissingChainRows(database, !chainTableAlreadyExisted);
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
    if (this.closed) throw new Error("Evidence capture audit sink is closed");
  }

  async append(event: LotteryEvidenceCaptureAuditEvent): Promise<void> {
    return this.coordinator.runParticipant("audit.append", async () => {
      this.ensureOpen();
      if (!event.idempotencyKey.trim())
        throw new Error("Audit idempotency key is required");
      if (event.eventType !== "lottery.evidence_capture.stored") {
        throw new Error("Unsupported evidence audit event type");
      }
      const digest = /^sha256:([a-f0-9]{64})$/.exec(event.contentHash)?.[1];
      if (
        !digest ||
        event.idempotencyKey !== event.captureId ||
        event.manifest.captureId !== event.captureId ||
        event.manifest.requestId !== event.requestId ||
        event.manifest.sourceRecordId !== event.sourceRecordId ||
        event.manifest.contentHash !== event.contentHash ||
        event.sourceRecordId !== "sha256-" + digest ||
        event.storageKey !== "sha256/" + digest.slice(0, 2) + "/" + digest ||
        !Number.isFinite(Date.parse(event.occurredAt))
      ) {
        throw new Error(
          "Evidence audit event identity or content address is inconsistent",
        );
      }
      const serialized = canonicalJson(event);
      const eventHash = sha256(serialized);
      this.database.exec("BEGIN IMMEDIATE");
      try {
        const chainState = this.verifyChainSnapshot();
        if (!chainState.valid) {
          throw new Error(
            "Audit hash chain integrity check failed before append: " +
              chainState.errors.join(", "),
          );
        }
        const existing = this.database
          .prepare(
            "SELECT idempotency_key, event_json, appended_at FROM lottery_evidence_capture_audit_events WHERE idempotency_key = ?",
          )
          .get(event.idempotencyKey) as unknown as AuditRow | undefined;
        if (existing) {
          if (existing.event_json !== serialized) {
            throw new Error(
              "Audit idempotency key was reused with a different event",
            );
          }
          const chain = this.database
            .prepare(
              "SELECT sequence, event_hash, previous_chain_hash, chain_hash, algorithm_version FROM lottery_evidence_capture_audit_chain WHERE idempotency_key = ?",
            )
            .get(event.idempotencyKey) as unknown as ChainRow | undefined;
          if (!chain || chain.event_hash !== eventHash) {
            throw new Error("Audit event exists without a valid chain record");
          }
          this.database.exec("COMMIT");
          return;
        }

        this.database
          .prepare(
            "INSERT INTO lottery_evidence_capture_audit_events (idempotency_key, event_type, event_json) VALUES (?, ?, ?)",
          )
          .run(event.idempotencyKey, event.eventType, serialized);

        const last = this.database
          .prepare(
            "SELECT sequence, chain_hash FROM lottery_evidence_capture_audit_chain ORDER BY sequence DESC LIMIT 1",
          )
          .get() as { sequence: number; chain_hash: string } | undefined;
        const sequence = (last?.sequence ?? 0) + 1;
        const previousChainHash = last?.chain_hash ?? GENESIS_HASH;
        const chainHash = calculateChainHash({
          sequence,
          idempotencyKey: event.idempotencyKey,
          eventHash,
          previousChainHash,
          algorithmVersion: CHAIN_ALGORITHM_VERSION,
        });
        this.database
          .prepare(
            "INSERT INTO lottery_evidence_capture_audit_chain (sequence, idempotency_key, event_hash, previous_chain_hash, chain_hash, algorithm_version) VALUES (?, ?, ?, ?, ?, ?)",
          )
          .run(
            sequence,
            event.idempotencyKey,
            eventHash,
            previousChainHash,
            chainHash,
            CHAIN_ALGORITHM_VERSION,
          );
        if (
          this.checkpointBatchOptions &&
          sequence % this.checkpointBatchOptions.batchSize === 0
        ) {
          const checkpointRows = this.database
            .prepare(
              "SELECT sequence, idempotency_key, event_hash, previous_chain_hash, chain_hash, algorithm_version FROM lottery_evidence_capture_audit_chain WHERE sequence <= ? ORDER BY sequence ASC",
            )
            .all(sequence) as unknown as ChainRow[];
          const issuedAt = this.checkpointBatchOptions.now();
          if (
            !(issuedAt instanceof Date) ||
            !Number.isFinite(issuedAt.getTime())
          ) {
            throw new Error("Checkpoint batch clock returned an invalid date");
          }
          const checkpoint = createLotteryEvidenceCaptureAuditCheckpoint(
            checkpointRows,
            this.checkpointBatchOptions.privateKey,
            issuedAt.toISOString(),
          );
          this.database
            .prepare(
              "INSERT INTO lottery_evidence_capture_audit_checkpoint_outbox (checkpoint_sequence, checkpoint_json, state, created_at) VALUES (?, ?, 'pending', ?)",
            )
            .run(sequence, canonicalJson(checkpoint), issuedAt.toISOString());
        }
        this.database.exec("COMMIT");
      } catch (error) {
        this.database.exec("ROLLBACK");
        throw error;
      }
    });
  }

  async listPendingCheckpointBatches(): Promise<
    readonly {
      readonly checkpointSequence: number;
      readonly checkpoint: LotteryEvidenceCaptureAuditCheckpoint;
      readonly state: "pending" | "prepared" | "archived_verified";
      readonly archiveEntryJson: string | null;
      readonly archiveRecordId: string | null;
      readonly createdAt: string;
    }[]
  > {
    this.ensureOpen();
    const rows = this.database
      .prepare(
        "SELECT checkpoint_sequence, checkpoint_json, state, archive_entry_json, archive_record_id, created_at FROM lottery_evidence_capture_audit_checkpoint_outbox ORDER BY checkpoint_sequence ASC",
      )
      .all() as unknown as Array<{
      checkpoint_sequence: number;
      checkpoint_json: string;
      state: "pending" | "prepared" | "archived_verified";
      archive_entry_json: string | null;
      archive_record_id: string | null;
      created_at: string;
    }>;
    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          checkpointSequence: row.checkpoint_sequence,
          checkpoint: JSON.parse(
            row.checkpoint_json,
          ) as LotteryEvidenceCaptureAuditCheckpoint,
          state: row.state,
          archiveEntryJson: row.archive_entry_json,
          archiveRecordId: row.archive_record_id,
          createdAt: row.created_at,
        }),
      ),
    );
  }

  /**
   * Persist the first signed archive entry before any provider publish call.
   * Concurrent retries for the same checkpoint and deterministic archive
   * identity retain the first durable bytes; callers must read them back.
   */
  async prepareCheckpointBatch(input: {
    readonly checkpointSequence: number;
    readonly archiveEntryJson: string;
    readonly archiveRecordId: string;
  }): Promise<void> {
    return this.coordinator.runParticipant("audit.outbox.prepare", async () => {
      this.ensureOpen();
      const entry = parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        input.archiveEntryJson,
      );
      if (
        entry.record.archiveRecordId !== input.archiveRecordId ||
        entry.record.checkpoint.sequence !== input.checkpointSequence
      ) {
        throw new Error(
          "Prepared archive entry does not match its checkpoint outbox identity",
        );
      }
      this.database.exec("BEGIN IMMEDIATE");
      try {
        const row = this.database
          .prepare(
            "SELECT checkpoint_json, state, archive_entry_json, archive_record_id FROM lottery_evidence_capture_audit_checkpoint_outbox WHERE checkpoint_sequence = ?",
          )
          .get(input.checkpointSequence) as
          | {
              checkpoint_json: string;
              state: "pending" | "prepared" | "archived_verified";
              archive_entry_json: string | null;
              archive_record_id: string | null;
            }
          | undefined;
        if (!row)
          throw new Error("Checkpoint batch is not present in the outbox");
        const storedCheckpoint = JSON.parse(
          row.checkpoint_json,
        ) as LotteryEvidenceCaptureAuditCheckpoint;
        if (
          canonicalJson(storedCheckpoint) !==
          canonicalJson(entry.record.checkpoint)
        ) {
          throw new Error(
            "Prepared archive entry contains a different checkpoint",
          );
        }
        if (row.state === "prepared" || row.state === "archived_verified") {
          if (
            !row.archive_entry_json ||
            row.archive_record_id !== input.archiveRecordId
          ) {
            throw new Error(
              "Checkpoint batch is already prepared with a different archive identity",
            );
          }
          // Another drainer may have won with different signed bytes for the
          // same checkpoint and deterministic archive identity. Preserve the
          // first durable bytes; the caller must read them back before publish.
          this.database.exec("COMMIT");
          return;
        }
        this.database
          .prepare(
            "UPDATE lottery_evidence_capture_audit_checkpoint_outbox SET state = 'prepared', archive_entry_json = ?, archive_record_id = ? WHERE checkpoint_sequence = ? AND state = 'pending'",
          )
          .run(
            input.archiveEntryJson,
            input.archiveRecordId,
            input.checkpointSequence,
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
    });
  }

  async markCheckpointBatchArchivedVerified(input: {
    readonly checkpointSequence: number;
    readonly archiveRecordId: string;
    readonly reader: LotteryEvidenceCaptureAuditCheckpointArchiveReader;
    readonly trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  }): Promise<void> {
    return this.coordinator.runParticipant(
      "audit.outbox.acknowledge",
      async () => {
        this.ensureOpen();
        const verification =
          await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
            reader: input.reader,
            trustedKeys: input.trustedKeys,
          });
        const persistedEntry = await input.reader.get(input.archiveRecordId);
        this.database.exec("BEGIN IMMEDIATE");
        try {
          const row = this.database
            .prepare(
              "SELECT state, archive_entry_json, archive_record_id FROM lottery_evidence_capture_audit_checkpoint_outbox WHERE checkpoint_sequence = ?",
            )
            .get(input.checkpointSequence) as
            | {
                state: "pending" | "prepared" | "archived_verified";
                archive_entry_json: string | null;
                archive_record_id: string | null;
              }
            | undefined;
          if (
            !row ||
            !row.archive_entry_json ||
            row.archive_record_id !== input.archiveRecordId
          ) {
            throw new Error(
              "Checkpoint batch has no matching prepared archive entry",
            );
          }
          const entry =
            parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
              row.archive_entry_json,
            );
          const lowerUnverified = this.database
            .prepare(
              "SELECT COUNT(*) AS count FROM lottery_evidence_capture_audit_checkpoint_outbox WHERE checkpoint_sequence < ? AND state <> 'archived_verified'",
            )
            .get(input.checkpointSequence) as { count: number };
          if (
            !verification.valid ||
            !verification.loadedRecordIds.includes(input.archiveRecordId) ||
            verification.loadedRecordIds.indexOf(input.archiveRecordId) + 1 !==
              entry.archiveSequence ||
            persistedEntry !== row.archive_entry_json ||
            lowerUnverified.count !== 0
          ) {
            throw new Error(
              "Archive verification does not prove this exact prepared entry is durably archived in order",
            );
          }
          if (row.state === "archived_verified") {
            this.database.exec("COMMIT");
            return;
          }
          if (row.state !== "prepared") {
            throw new Error(
              "Checkpoint batch must be prepared before archive verification",
            );
          }
          this.database
            .prepare(
              "UPDATE lottery_evidence_capture_audit_checkpoint_outbox SET state = 'archived_verified' WHERE checkpoint_sequence = ? AND state = 'prepared'",
            )
            .run(input.checkpointSequence);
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

  async get(
    idempotencyKey: string,
  ): Promise<LotteryEvidenceCaptureAuditEvent | null> {
    this.ensureOpen();
    const row = this.database
      .prepare(
        "SELECT event_json FROM lottery_evidence_capture_audit_events WHERE idempotency_key = ?",
      )
      .get(idempotencyKey) as { event_json: string } | undefined;
    return row
      ? (JSON.parse(row.event_json) as LotteryEvidenceCaptureAuditEvent)
      : null;
  }

  private verifyChainSnapshot(): LotteryEvidenceCaptureAuditChainVerification {
    const rows = this.database
      .prepare(
        `
      SELECT c.sequence, c.idempotency_key, c.event_hash, c.previous_chain_hash,
             c.chain_hash, c.algorithm_version, e.event_type, e.event_json
      FROM lottery_evidence_capture_audit_chain c
      LEFT JOIN lottery_evidence_capture_audit_events e
        ON e.idempotency_key = c.idempotency_key
      ORDER BY c.sequence ASC
    `,
      )
      .all() as unknown as Array<
      ChainRow & { event_type: string | null; event_json: string | null }
    >;
    const eventCount = (
      this.database
        .prepare(
          "SELECT COUNT(*) AS count FROM lottery_evidence_capture_audit_events",
        )
        .get() as { count: number }
    ).count;
    const errors: string[] = [];
    let expectedSequence = 1;
    let previousHash = GENESIS_HASH;
    for (const row of rows) {
      if (row.sequence !== expectedSequence)
        errors.push("sequence_gap_or_reordering_at_" + row.sequence);
      if (row.event_json === null)
        errors.push("chain_entry_missing_event_at_" + row.sequence);
      else {
        if (sha256(row.event_json) !== row.event_hash)
          errors.push("event_hash_mismatch_at_" + row.sequence);
        try {
          if (
            !isConsistentAuditEvent(
              JSON.parse(row.event_json) as unknown,
              row.idempotency_key,
              row.event_type,
            )
          ) {
            errors.push("event_identity_mismatch_at_" + row.sequence);
          }
        } catch {
          errors.push("invalid_event_json_at_" + row.sequence);
        }
      }
      if (row.previous_chain_hash !== previousHash)
        errors.push("previous_hash_mismatch_at_" + row.sequence);
      if (row.algorithm_version !== CHAIN_ALGORITHM_VERSION)
        errors.push("unsupported_algorithm_at_" + row.sequence);
      // Recalculate the chain from the payload's actual digest, not the stored
      // event_hash. This makes payload tampering invalidate both the event digest
      // and the chain hash at that position.
      const verifiedEventHash =
        row.event_json === null ? row.event_hash : sha256(row.event_json);
      const calculated = calculateChainHash({
        sequence: row.sequence,
        idempotencyKey: row.idempotency_key,
        eventHash: verifiedEventHash,
        previousChainHash: row.previous_chain_hash,
        algorithmVersion: row.algorithm_version,
      });
      if (calculated !== row.chain_hash)
        errors.push("chain_hash_mismatch_at_" + row.sequence);
      previousHash = row.chain_hash;
      expectedSequence += 1;
    }
    if (eventCount !== rows.length)
      errors.push("audit_event_chain_count_mismatch");
    return {
      valid: errors.length === 0,
      verifiedEventCount: rows.length,
      headSequence: rows.at(-1)?.sequence ?? 0,
      headHash: rows.at(-1)?.chain_hash ?? GENESIS_HASH,
      errors,
    };
  }

  /**
   * Creates a signed Merkle checkpoint. The caller MUST retain the returned
   * checkpoint outside this SQLite database (and protect the Ed25519 private key).
   */
  createCheckpoint(
    privateKey: KeyObject,
    issuedAt?: string,
  ): LotteryEvidenceCaptureAuditCheckpoint {
    this.ensureOpen();
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const verification = this.verifyChainSnapshot();
      if (!verification.valid) {
        throw new Error(
          "Cannot checkpoint an invalid audit chain: " +
            verification.errors.join(", "),
        );
      }
      const rows = this.database
        .prepare(
          "SELECT sequence, idempotency_key, event_hash, previous_chain_hash, chain_hash, algorithm_version FROM lottery_evidence_capture_audit_chain ORDER BY sequence ASC",
        )
        .all() as unknown as ChainRow[];
      const checkpoint = createLotteryEvidenceCaptureAuditCheckpoint(
        rows,
        privateKey,
        issuedAt,
      );
      this.database.exec("COMMIT");
      return checkpoint;
    } catch (error) {
      this.database.exec("ROLLBACK");
      throw error;
    }
  }

  /**
   * Verifies the checkpoint signature and compares its Merkle root with the
   * corresponding local chain prefix. A valid signature is meaningful only if
   * its checkpoint was retained independently of this database.
   */
  verifyCheckpoint(
    checkpoint: LotteryEvidenceCaptureAuditCheckpoint,
    publicKey: KeyObject,
  ): LotteryEvidenceCaptureAuditCheckpointVerification {
    this.ensureOpen();
    this.database.exec("BEGIN");
    try {
      const signatureValid =
        verifyLotteryEvidenceCaptureAuditCheckpointSignature(
          checkpoint,
          publicKey,
        );
      const chainState = this.verifyChainSnapshot();
      const rows = this.database
        .prepare(
          "SELECT sequence, idempotency_key, event_hash, previous_chain_hash, chain_hash, algorithm_version FROM lottery_evidence_capture_audit_chain ORDER BY sequence ASC",
        )
        .all() as unknown as ChainRow[];
      const sequence =
        Number.isSafeInteger(checkpoint?.sequence) && checkpoint.sequence >= 0
          ? checkpoint.sequence
          : -1;
      const prefix =
        sequence < 0 ? [] : rows.filter((row) => row.sequence <= sequence);
      const sequencePresent =
        sequence >= 0 &&
        prefix.length === sequence &&
        (sequence === 0 || prefix.at(-1)?.sequence === sequence);
      let rootMatches = false;
      if (sequencePresent) {
        try {
          rootMatches =
            createLotteryEvidenceCaptureAuditMerkleRoot(prefix) ===
            checkpoint.rootHash;
        } catch {
          rootMatches = false;
        }
      }
      const expectedHead =
        sequence === 0 ? GENESIS_HASH : prefix.at(-1)?.chain_hash;
      const headMatches =
        sequencePresent && expectedHead === checkpoint.headChainHash;
      const matches = sequencePresent && rootMatches && headMatches;
      const errors: string[] = [];
      if (!signatureValid) errors.push("checkpoint_signature_invalid");
      if (!chainState.valid)
        errors.push(
          ...chainState.errors.map((error) => "audit_chain_" + error),
        );
      if (!sequencePresent) errors.push("checkpoint_sequence_not_present");
      if (sequencePresent && !rootMatches)
        errors.push("checkpoint_merkle_root_mismatch");
      if (sequencePresent && !headMatches)
        errors.push("checkpoint_head_hash_mismatch");
      const result = {
        valid: errors.length === 0 && matches,
        signatureValid,
        chainValid: chainState.valid,
        matches,
        errors,
      };
      this.database.exec("COMMIT");
      return result;
    } catch (error) {
      this.database.exec("ROLLBACK");
      throw error;
    }
  }

  /**
   * Export a transactionally consistent read view of audit events, hash-chain
   * rows, and checkpoint outbox. This does not include the separate archive DB;
   * the caller must export that store and verify the combined snapshot against
   * the independently supplied signed recovery anchor.
   */
  exportRecoverySnapshotParts(createdAt: string): {
    readonly createdAt: string;
    readonly auditEvents: readonly {
      readonly idempotencyKey: string;
      readonly eventJson: string;
    }[];
    readonly auditChain: readonly {
      readonly sequence: number;
      readonly idempotencyKey: string;
      readonly eventHash: string;
      readonly previousChainHash: string;
      readonly chainHash: string;
      readonly algorithmVersion: 1;
    }[];
    readonly checkpointOutbox: readonly {
      readonly checkpointSequence: number;
      readonly checkpointJson: string;
      readonly state: "pending" | "prepared" | "archived_verified";
      readonly archiveEntryJson: string | null;
      readonly archiveRecordId: string | null;
      readonly createdAt: string;
    }[];
  } {
    this.ensureOpen();
    if (
      !Number.isFinite(Date.parse(createdAt)) ||
      new Date(createdAt).toISOString() !== createdAt
    ) {
      throw new Error(
        "Recovery snapshot export timestamp must be canonical UTC",
      );
    }
    this.database.exec("BEGIN");
    try {
      const verification = this.verifyChainSnapshot();
      if (!verification.valid) {
        throw new Error(
          "Cannot export an invalid audit database: " +
            verification.errors.join(", "),
        );
      }
      const auditRows = this.database
        .prepare(
          `
        SELECT c.sequence, c.idempotency_key, e.event_json, c.event_hash,
               c.previous_chain_hash, c.chain_hash, c.algorithm_version
        FROM lottery_evidence_capture_audit_chain c
        INNER JOIN lottery_evidence_capture_audit_events e
          ON e.idempotency_key = c.idempotency_key
        ORDER BY c.sequence ASC
      `,
        )
        .all() as unknown as Array<{
        sequence: number;
        idempotency_key: string;
        event_json: string;
        event_hash: string;
        previous_chain_hash: string;
        chain_hash: string;
        algorithm_version: number;
      }>;
      const eventCount = (
        this.database
          .prepare(
            "SELECT COUNT(*) AS count FROM lottery_evidence_capture_audit_events",
          )
          .get() as { count: number }
      ).count;
      if (auditRows.length !== eventCount) {
        throw new Error(
          "Cannot export audit database with orphaned or missing event rows",
        );
      }
      const outboxRows = this.database
        .prepare(
          `
        SELECT checkpoint_sequence, checkpoint_json, state, archive_entry_json,
               archive_record_id, created_at
        FROM lottery_evidence_capture_audit_checkpoint_outbox
        ORDER BY checkpoint_sequence ASC
      `,
        )
        .all() as unknown as Array<{
        checkpoint_sequence: number;
        checkpoint_json: string;
        state: "pending" | "prepared" | "archived_verified";
        archive_entry_json: string | null;
        archive_record_id: string | null;
        created_at: string;
      }>;
      const result = Object.freeze({
        createdAt,
        auditEvents: Object.freeze(
          auditRows.map((row) =>
            Object.freeze({
              idempotencyKey: row.idempotency_key,
              eventJson: row.event_json,
            }),
          ),
        ),
        auditChain: Object.freeze(
          auditRows.map((row) =>
            Object.freeze({
              sequence: row.sequence,
              idempotencyKey: row.idempotency_key,
              eventHash: row.event_hash,
              previousChainHash: row.previous_chain_hash,
              chainHash: row.chain_hash,
              algorithmVersion: row.algorithm_version as 1,
            }),
          ),
        ),
        checkpointOutbox: Object.freeze(
          outboxRows.map((row) =>
            Object.freeze({
              checkpointSequence: row.checkpoint_sequence,
              checkpointJson: row.checkpoint_json,
              state: row.state,
              archiveEntryJson: row.archive_entry_json,
              archiveRecordId: row.archive_record_id,
              createdAt: row.created_at,
            }),
          ),
        ),
      });
      this.database.exec("COMMIT");
      return result;
    } catch (error) {
      try {
        this.database.exec("ROLLBACK");
      } catch {
        /* transaction may already be closed */
      }
      throw error;
    }
  }

  /**
   * Restore audit events, chain rows and checkpoint outbox into a fresh,
   * disposable SQLite target. This is deliberately separate from archive
   * restore: SQLite cannot atomically commit across the two database files.
   * On any error the caller must discard the target database.
   */
  restoreRecoverySnapshotParts(input: {
    readonly auditEvents: readonly {
      readonly idempotencyKey: string;
      readonly eventJson: string;
    }[];
    readonly auditChain: readonly {
      readonly sequence: number;
      readonly idempotencyKey: string;
      readonly eventHash: string;
      readonly previousChainHash: string;
      readonly chainHash: string;
      readonly algorithmVersion: 1;
    }[];
    readonly checkpointOutbox: readonly {
      readonly checkpointSequence: number;
      readonly checkpointJson: string;
      readonly state: "pending" | "prepared" | "archived_verified";
      readonly archiveEntryJson: string | null;
      readonly archiveRecordId: string | null;
      readonly createdAt: string;
    }[];
  }): void {
    return this.coordinator.runSynchronousParticipant("audit.restore", () => {
      this.ensureOpen();
      const existing = this.database
        .prepare(
          "SELECT (SELECT COUNT(*) FROM lottery_evidence_capture_audit_events) + " +
            "(SELECT COUNT(*) FROM lottery_evidence_capture_audit_chain) + " +
            "(SELECT COUNT(*) FROM lottery_evidence_capture_audit_checkpoint_outbox) AS count",
        )
        .get() as { count: number };
      if (existing.count !== 0)
        throw new Error("Audit recovery target must be empty");
      if (input.auditEvents.length !== input.auditChain.length) {
        throw new Error("Audit recovery event and chain counts differ");
      }
      this.database.exec("BEGIN IMMEDIATE");
      try {
        for (let index = 0; index < input.auditEvents.length; index += 1) {
          const event = input.auditEvents[index];
          const chain = input.auditChain[index];
          if (
            chain.sequence !== index + 1 ||
            chain.idempotencyKey !== event.idempotencyKey ||
            chain.algorithmVersion !== CHAIN_ALGORITHM_VERSION ||
            sha256(event.eventJson) !== chain.eventHash
          ) {
            throw new Error(
              "Audit recovery event/chain identity or digest mismatch at " +
                (index + 1),
            );
          }
          const parsed = JSON.parse(event.eventJson) as Record<string, unknown>;
          if (
            !isConsistentAuditEvent(
              parsed,
              event.idempotencyKey,
              typeof parsed.eventType === "string" ? parsed.eventType : null,
            )
          ) {
            throw new Error(
              "Audit recovery event payload is invalid at " + (index + 1),
            );
          }
          this.database
            .prepare(
              "INSERT INTO lottery_evidence_capture_audit_events (idempotency_key, event_type, event_json) VALUES (?, ?, ?)",
            )
            .run(
              event.idempotencyKey,
              "lottery.evidence_capture.stored",
              event.eventJson,
            );
          this.database
            .prepare(
              "INSERT INTO lottery_evidence_capture_audit_chain (sequence, idempotency_key, event_hash, previous_chain_hash, chain_hash, algorithm_version) VALUES (?, ?, ?, ?, ?, ?)",
            )
            .run(
              chain.sequence,
              chain.idempotencyKey,
              chain.eventHash,
              chain.previousChainHash,
              chain.chainHash,
              chain.algorithmVersion,
            );
        }
        for (const row of input.checkpointOutbox) {
          const checkpoint = JSON.parse(
            row.checkpointJson,
          ) as LotteryEvidenceCaptureAuditCheckpoint;
          if (
            canonicalJson(checkpoint) !== row.checkpointJson ||
            checkpoint.sequence !== row.checkpointSequence ||
            !Number.isFinite(Date.parse(row.createdAt)) ||
            (row.state === "pending") !== (row.archiveEntryJson === null) ||
            (row.state === "pending") !== (row.archiveRecordId === null)
          ) {
            throw new Error(
              "Audit recovery outbox row is malformed at checkpoint " +
                row.checkpointSequence,
            );
          }
          if (row.archiveEntryJson !== null) {
            const entry =
              parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
                row.archiveEntryJson,
              );
            if (
              entry.record.archiveRecordId !== row.archiveRecordId ||
              entry.record.checkpoint.sequence !== row.checkpointSequence ||
              canonicalJson(entry.record.checkpoint) !== row.checkpointJson
            ) {
              throw new Error(
                "Audit recovery outbox archive identity mismatch at checkpoint " +
                  row.checkpointSequence,
              );
            }
          }
          this.database
            .prepare(
              "INSERT INTO lottery_evidence_capture_audit_checkpoint_outbox (checkpoint_sequence, checkpoint_json, state, archive_entry_json, archive_record_id, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            )
            .run(
              row.checkpointSequence,
              row.checkpointJson,
              row.state,
              row.archiveEntryJson,
              row.archiveRecordId,
              row.createdAt,
            );
        }
        const verification = this.verifyChainSnapshot();
        if (!verification.valid) {
          throw new Error(
            "Restored audit chain verification failed: " +
              verification.errors.join(", "),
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
    });
  }

  async verifyChain(): Promise<LotteryEvidenceCaptureAuditChainVerification> {
    this.ensureOpen();
    return this.verifyChainSnapshot();
  }

  /**
   * Return the verified-chain position hash needed to prove that a local
   * chain which is ahead still contains the exact anchored prefix.
   */
  async getChainHashAtSequence(sequence: number): Promise<string | null> {
    this.ensureOpen();
    if (!Number.isSafeInteger(sequence) || sequence < 0) {
      throw new Error(
        "Audit chain sequence must be a non-negative safe integer",
      );
    }
    if (sequence === 0) return GENESIS_HASH;
    const row = this.database
      .prepare(
        "SELECT chain_hash FROM lottery_evidence_capture_audit_chain WHERE sequence = ?",
      )
      .get(sequence) as { chain_hash: string } | undefined;
    return row?.chain_hash ?? null;
  }

  close(): void {
    if (this.closed) return;
    this.database.close();
    this.closed = true;
  }
}
