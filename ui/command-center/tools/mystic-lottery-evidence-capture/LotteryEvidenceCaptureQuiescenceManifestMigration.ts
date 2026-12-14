import { randomUUID } from "node:crypto";
import { lstatSync, realpathSync, type Stats } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export const HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V1_DIGEST =
  "f558268df239b7e8b2f557fdcd7ab4d1bbc088b6cf4c38b5567df825aae9de92";
export const HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST =
  "1ebf453066706558b0850a7ade2292df0ffe83b1ae1362b3016acf1aaac69617";
export const CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST =
  "c3713bb5a5f3d2c0d4d0f1c7c81ae1252b2c8768cb2f39ac44607f582e466fbb";
export const LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_MIGRATION_ID =
  "participant-manifest-v2-to-v3";

const STORAGE_SCHEMA_VERSION = 3;
const OLD_MANIFEST_VERSION = 2;
const NEW_MANIFEST_VERSION = 3;
const DEFAULT_BUSY_TIMEOUT_MS = 5_000;
const MAX_BUSY_TIMEOUT_MS = 60_000;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATE_TABLE = "lottery_evidence_capture_quiescence_state";
const LEASE_TABLE = "lottery_evidence_capture_quiescence_operation_leases";
const METADATA_TABLE = "lottery_evidence_capture_quiescence_metadata";
const MIGRATION_TABLE =
  "lottery_evidence_capture_quiescence_manifest_migration_receipts";
const MIGRATION_UPDATE_TRIGGER =
  "lottery_evidence_capture_quiescence_manifest_migration_no_update";
const MIGRATION_DELETE_TRIGGER =
  "lottery_evidence_capture_quiescence_manifest_migration_no_delete";

export interface LotteryEvidenceCaptureQuiescenceManifestMigrationOptions {
  readonly databasePath: string;
  readonly busyTimeoutMs?: number;
  readonly now?: () => Date;
}

export type LotteryEvidenceCaptureQuiescenceManifestMigrationResult =
  | {
      readonly disposition: "migrated";
      readonly receiptId: string;
      readonly databaseUuid: string;
      readonly epoch: number;
      readonly migratedAt: string;
    }
  | {
      readonly disposition: "already-applied";
      readonly receiptId: string;
      readonly databaseUuid: string;
      readonly epoch: number;
      readonly migratedAt: string;
    };

interface CoordinatorStateRow {
  readonly singleton_id: number;
  readonly schema_version: number;
  readonly mode: string;
  readonly epoch: number;
  readonly freeze_id: string | null;
  readonly freeze_owner_instance_id: string | null;
  readonly freeze_owner_host: string | null;
  readonly freeze_owner_pid: number | null;
  readonly freeze_started_at: string | null;
  readonly participant_manifest_digest: string;
}

interface MigrationReceiptRow {
  readonly receipt_id: string;
  readonly database_uuid: string;
  readonly migration_id: string;
  readonly old_manifest_schema_version: number;
  readonly new_manifest_schema_version: number;
  readonly old_manifest_digest: string;
  readonly new_manifest_digest: string;
  readonly observed_epoch: number;
  readonly migrated_at: string;
}

function requiredString(row: Record<string, unknown>, column: string): string {
  const value = row[column];
  if (typeof value !== "string") {
    fail("SQLite row contains an invalid string column: " + column);
  }
  return value;
}

function nullableString(
  row: Record<string, unknown>,
  column: string,
): string | null {
  const value = row[column];
  if (value === null) {
    return null;
  }
  if (typeof value !== "string") {
    fail("SQLite row contains an invalid nullable string column: " + column);
  }
  return value;
}

function requiredSafeInteger(
  row: Record<string, unknown>,
  column: string,
): number {
  const value = row[column];
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    fail("SQLite row contains an invalid safe-integer column: " + column);
  }
  return value;
}

function nullableSafeInteger(
  row: Record<string, unknown>,
  column: string,
): number | null {
  const value = row[column];
  if (value === null) {
    return null;
  }
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    fail(
      "SQLite row contains an invalid nullable safe-integer column: " + column,
    );
  }
  return value;
}

function coordinatorStateRow(
  row: Record<string, unknown>,
): CoordinatorStateRow {
  return {
    singleton_id: requiredSafeInteger(row, "singleton_id"),
    schema_version: requiredSafeInteger(row, "schema_version"),
    mode: requiredString(row, "mode"),
    epoch: requiredSafeInteger(row, "epoch"),
    freeze_id: nullableString(row, "freeze_id"),
    freeze_owner_instance_id: nullableString(row, "freeze_owner_instance_id"),
    freeze_owner_host: nullableString(row, "freeze_owner_host"),
    freeze_owner_pid: nullableSafeInteger(row, "freeze_owner_pid"),
    freeze_started_at: nullableString(row, "freeze_started_at"),
    participant_manifest_digest: requiredString(
      row,
      "participant_manifest_digest",
    ),
  };
}

function migrationReceiptRow(
  row: Record<string, unknown>,
): MigrationReceiptRow {
  return {
    receipt_id: requiredString(row, "receipt_id"),
    database_uuid: requiredString(row, "database_uuid"),
    migration_id: requiredString(row, "migration_id"),
    old_manifest_schema_version: requiredSafeInteger(
      row,
      "old_manifest_schema_version",
    ),
    new_manifest_schema_version: requiredSafeInteger(
      row,
      "new_manifest_schema_version",
    ),
    old_manifest_digest: requiredString(row, "old_manifest_digest"),
    new_manifest_digest: requiredString(row, "new_manifest_digest"),
    observed_epoch: requiredSafeInteger(row, "observed_epoch"),
    migrated_at: requiredString(row, "migrated_at"),
  };
}

function fail(message: string): never {
  throw new Error("Quiescence manifest migration: " + message);
}

function canonicalDatabasePath(databasePath: string): string {
  if (
    typeof databasePath !== "string" ||
    !databasePath.trim() ||
    databasePath === ":memory:"
  ) {
    return fail("an existing persistent SQLite database path is required");
  }
  const absolutePath = resolve(databasePath);
  let info: Stats;
  try {
    info = lstatSync(absolutePath);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: unknown }).code === "ENOENT"
    ) {
      return fail(
        "database file does not exist; no file or directory was created",
      );
    }
    throw error;
  }
  if (info.isSymbolicLink() || !info.isFile()) {
    return fail("database path must be a regular non-symlink file");
  }
  const canonicalPath = realpathSync(absolutePath);
  const canonicalInfo = lstatSync(canonicalPath);
  if (canonicalInfo.isSymbolicLink() || !canonicalInfo.isFile()) {
    return fail("canonical database path must be a regular non-symlink file");
  }
  return canonicalPath;
}

function objectSql(
  database: DatabaseSync,
  type: "table" | "trigger",
  name: string,
): string | null {
  const row = database
    .prepare("SELECT sql FROM sqlite_master WHERE type = ? AND name = ?")
    .get(type, name) as { sql: string | null } | undefined;
  return row?.sql ?? null;
}

function requireTable(database: DatabaseSync, name: string): void {
  if (!objectSql(database, "table", name)) {
    fail("required table is missing: " + name);
  }
}

function normalizedSql(sql: string): string {
  return sql.replace(/\s+/g, " ").trim().toUpperCase();
}

function requireAppendOnlyTrigger(
  database: DatabaseSync,
  name: string,
  action: "UPDATE" | "DELETE",
  table: string,
): void {
  const sql = objectSql(database, "trigger", name);
  const normalized = sql ? normalizedSql(sql) : "";
  if (
    !normalized.includes("BEFORE " + action + " ON " + table.toUpperCase()) ||
    !normalized.includes("RAISE(ABORT")
  ) {
    fail("required append-only trigger is missing or malformed: " + name);
  }
}

function requireColumns(
  database: DatabaseSync,
  table: string,
  expected: readonly string[],
): void {
  const rows = database
    .prepare("PRAGMA table_info('" + table + "')")
    .all() as Array<{ name: string }>;
  const actual = rows.map((row) => row.name);
  if (
    actual.length !== expected.length ||
    expected.some((column, index) => actual[index] !== column)
  ) {
    fail("table has an unexpected column contract: " + table);
  }
}

function canonicalUtcTimestamp(value: string): boolean {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

function validateBaseSchema(database: DatabaseSync): {
  databaseUuid: string;
  state: CoordinatorStateRow;
} {
  const integrity = database.prepare("PRAGMA integrity_check").all() as Array<{
    integrity_check: string;
  }>;
  if (integrity.length !== 1 || integrity[0]?.integrity_check !== "ok") {
    fail("SQLite integrity_check must return exactly ok");
  }

  for (const table of [
    STATE_TABLE,
    LEASE_TABLE,
    "lottery_evidence_capture_quiescence_freeze_receipts",
    "lottery_evidence_capture_quiescence_owner_termination_receipts",
    METADATA_TABLE,
    "lottery_evidence_capture_quiescence_takeover_challenges",
    "lottery_evidence_capture_quiescence_takeover_receipts",
  ]) {
    requireTable(database, table);
  }
  requireColumns(database, METADATA_TABLE, [
    "singleton_id",
    "database_uuid",
    "takeover_generation",
  ]);
  requireColumns(
    database,
    "lottery_evidence_capture_quiescence_takeover_challenges",
    ["challenge_id", "challenge", "created_at", "expires_at", "status"],
  );
  requireColumns(
    database,
    "lottery_evidence_capture_quiescence_takeover_receipts",
    [
      "receipt_id",
      "takeover_generation",
      "database_uuid",
      "freeze_id",
      "freeze_epoch",
      "prior_mode",
      "prior_owner_instance_id",
      "prior_owner_host",
      "prior_owner_pid",
      "new_owner_instance_id",
      "new_owner_host",
      "new_owner_pid",
      "challenge_id",
      "challenge_sha256",
      "participant_manifest_digest",
      "lease_inventory_sha256",
      "authority_id",
      "authority_public_key_sha256",
      "evidence_reference",
      "evidence_sha256",
      "attestation_sha256",
      "signature_sha256",
      "verified_at",
      "taken_over_at",
    ],
  );
  requireAppendOnlyTrigger(
    database,
    "lottery_evidence_capture_quiescence_owner_receipts_no_update",
    "UPDATE",
    "lottery_evidence_capture_quiescence_owner_termination_receipts",
  );
  requireAppendOnlyTrigger(
    database,
    "lottery_evidence_capture_quiescence_owner_receipts_no_delete",
    "DELETE",
    "lottery_evidence_capture_quiescence_owner_termination_receipts",
  );
  requireAppendOnlyTrigger(
    database,
    "lottery_evidence_capture_quiescence_takeover_receipts_no_update",
    "UPDATE",
    "lottery_evidence_capture_quiescence_takeover_receipts",
  );
  requireAppendOnlyTrigger(
    database,
    "lottery_evidence_capture_quiescence_takeover_receipts_no_delete",
    "DELETE",
    "lottery_evidence_capture_quiescence_takeover_receipts",
  );

  const states = database
    .prepare("SELECT * FROM " + STATE_TABLE)
    .all()
    .map(coordinatorStateRow);
  if (states.length !== 1 || states[0]?.singleton_id !== 1) {
    fail("exactly one coordinator singleton state row is required");
  }
  const state = states[0]!;
  if (
    state.schema_version !== STORAGE_SCHEMA_VERSION ||
    !Number.isSafeInteger(state.epoch) ||
    state.epoch < 0
  ) {
    fail("storage schema v3 and a valid non-negative epoch are required");
  }

  const metadataRows = database
    .prepare(
      "SELECT singleton_id, database_uuid, takeover_generation FROM " +
        METADATA_TABLE +
        " ORDER BY singleton_id",
    )
    .all() as Array<{
    singleton_id: number;
    database_uuid: string;
    takeover_generation: number;
  }>;
  if (
    metadataRows.length !== 1 ||
    metadataRows[0]?.singleton_id !== 1 ||
    !UUID_PATTERN.test(metadataRows[0]?.database_uuid ?? "") ||
    !Number.isSafeInteger(metadataRows[0]?.takeover_generation) ||
    metadataRows[0]!.takeover_generation < 0
  ) {
    fail(
      "the .35 metadata singleton/database UUID/takeover generation is invalid",
    );
  }

  return { databaseUuid: metadataRows[0]!.database_uuid, state };
}

function migrationReceiptObjectsExist(database: DatabaseSync): boolean {
  return Boolean(
    objectSql(database, "table", MIGRATION_TABLE) ||
    objectSql(database, "trigger", MIGRATION_UPDATE_TRIGGER) ||
    objectSql(database, "trigger", MIGRATION_DELETE_TRIGGER),
  );
}

function createMigrationReceiptSchema(database: DatabaseSync): void {
  database.exec(
    "CREATE TABLE " +
      MIGRATION_TABLE +
      " (" +
      "receipt_id TEXT PRIMARY KEY NOT NULL, " +
      "database_uuid TEXT NOT NULL, " +
      "migration_id TEXT NOT NULL, " +
      "old_manifest_schema_version INTEGER NOT NULL, " +
      "new_manifest_schema_version INTEGER NOT NULL, " +
      "old_manifest_digest TEXT NOT NULL, " +
      "new_manifest_digest TEXT NOT NULL, " +
      "observed_epoch INTEGER NOT NULL, " +
      "migrated_at TEXT NOT NULL, " +
      "UNIQUE (database_uuid, migration_id)" +
      ")",
  );
  database.exec(
    "CREATE TRIGGER " +
      MIGRATION_UPDATE_TRIGGER +
      " BEFORE UPDATE ON " +
      MIGRATION_TABLE +
      " BEGIN SELECT RAISE(ABORT, 'manifest migration receipts are append-only'); END",
  );
  database.exec(
    "CREATE TRIGGER " +
      MIGRATION_DELETE_TRIGGER +
      " BEFORE DELETE ON " +
      MIGRATION_TABLE +
      " BEGIN SELECT RAISE(ABORT, 'manifest migration receipts are append-only'); END",
  );
}

function validateMigrationReceiptSchema(database: DatabaseSync): void {
  requireTable(database, MIGRATION_TABLE);
  requireColumns(database, MIGRATION_TABLE, [
    "receipt_id",
    "database_uuid",
    "migration_id",
    "old_manifest_schema_version",
    "new_manifest_schema_version",
    "old_manifest_digest",
    "new_manifest_digest",
    "observed_epoch",
    "migrated_at",
  ]);
  const tableSql = normalizedSql(
    objectSql(database, "table", MIGRATION_TABLE) ?? "",
  );
  if (!tableSql.includes("UNIQUE (DATABASE_UUID, MIGRATION_ID)")) {
    fail("migration receipt uniqueness contract is malformed");
  }
  requireAppendOnlyTrigger(
    database,
    MIGRATION_UPDATE_TRIGGER,
    "UPDATE",
    MIGRATION_TABLE,
  );
  requireAppendOnlyTrigger(
    database,
    MIGRATION_DELETE_TRIGGER,
    "DELETE",
    MIGRATION_TABLE,
  );
}

function validateCompletedReceipt(
  database: DatabaseSync,
  databaseUuid: string,
  currentEpoch: number,
): MigrationReceiptRow {
  if (!objectSql(database, "table", MIGRATION_TABLE)) {
    fail("v3 digest requires exactly one completed migration receipt");
  }
  validateMigrationReceiptSchema(database);
  const receipts = database
    .prepare("SELECT * FROM " + MIGRATION_TABLE)
    .all()
    .map(migrationReceiptRow);
  if (receipts.length !== 1) {
    fail("v3 digest requires exactly one completed migration receipt");
  }
  const receipt = receipts[0]!;
  if (
    !UUID_PATTERN.test(receipt.receipt_id) ||
    receipt.database_uuid !== databaseUuid ||
    receipt.migration_id !==
      LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_MIGRATION_ID ||
    receipt.old_manifest_schema_version !== OLD_MANIFEST_VERSION ||
    receipt.new_manifest_schema_version !== NEW_MANIFEST_VERSION ||
    receipt.old_manifest_digest !==
      HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST ||
    receipt.new_manifest_digest !==
      CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST ||
    !Number.isSafeInteger(receipt.observed_epoch) ||
    receipt.observed_epoch < 0 ||
    receipt.observed_epoch > currentEpoch ||
    !canonicalUtcTimestamp(receipt.migrated_at)
  ) {
    fail("v3 state has a missing, malformed or conflicting migration receipt");
  }
  return receipt;
}

export function migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3(
  options: LotteryEvidenceCaptureQuiescenceManifestMigrationOptions,
): LotteryEvidenceCaptureQuiescenceManifestMigrationResult {
  const databasePath = canonicalDatabasePath(options.databasePath);
  const busyTimeoutMs = options.busyTimeoutMs ?? DEFAULT_BUSY_TIMEOUT_MS;
  if (
    !Number.isSafeInteger(busyTimeoutMs) ||
    busyTimeoutMs < 1 ||
    busyTimeoutMs > MAX_BUSY_TIMEOUT_MS
  ) {
    fail("busyTimeoutMs must be an integer from 1 through 60000");
  }
  const now = options.now ?? (() => new Date());
  const database = new DatabaseSync(databasePath);
  let transactionOpen = false;
  try {
    database.exec("PRAGMA busy_timeout = " + busyTimeoutMs);
    database.exec("BEGIN IMMEDIATE");
    transactionOpen = true;

    const { databaseUuid, state } = validateBaseSchema(database);
    const leaseCount = database
      .prepare("SELECT COUNT(*) AS count FROM " + LEASE_TABLE)
      .get() as { count: number };

    if (
      state.participant_manifest_digest ===
      CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST
    ) {
      const receipt = validateCompletedReceipt(
        database,
        databaseUuid,
        state.epoch,
      );
      database.exec("COMMIT");
      transactionOpen = false;
      return {
        disposition: "already-applied",
        receiptId: receipt.receipt_id,
        databaseUuid,
        epoch: state.epoch,
        migratedAt: receipt.migrated_at,
      };
    }

    if (
      state.participant_manifest_digest !==
      HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST
    ) {
      fail("state does not contain the exact historical manifest-v2 digest");
    }
    if (state.mode !== "OPEN") {
      fail("migration is permitted only while coordinator mode is OPEN");
    }
    if (leaseCount.count !== 0) {
      fail("migration requires zero active operation leases");
    }
    if (
      state.freeze_id !== null ||
      state.freeze_owner_instance_id !== null ||
      state.freeze_owner_host !== null ||
      state.freeze_owner_pid !== null ||
      state.freeze_started_at !== null
    ) {
      fail("migration requires every active freeze identity field to be NULL");
    }
    if (migrationReceiptObjectsExist(database)) {
      fail(
        "v2 state already contains migration receipt objects; partial state is ambiguous",
      );
    }

    const timestamp = now();
    if (!(timestamp instanceof Date) || !Number.isFinite(timestamp.getTime())) {
      fail("migration clock returned an invalid date");
    }
    const migratedAt = timestamp.toISOString();
    const receiptId = randomUUID();

    createMigrationReceiptSchema(database);
    database
      .prepare(
        "INSERT INTO " +
          MIGRATION_TABLE +
          " (receipt_id, database_uuid, migration_id, old_manifest_schema_version, " +
          "new_manifest_schema_version, old_manifest_digest, new_manifest_digest, observed_epoch, migrated_at) " +
          "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        receiptId,
        databaseUuid,
        LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_MIGRATION_ID,
        OLD_MANIFEST_VERSION,
        NEW_MANIFEST_VERSION,
        HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST,
        CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST,
        state.epoch,
        migratedAt,
      );

    const update = database
      .prepare(
        "UPDATE " +
          STATE_TABLE +
          " SET participant_manifest_digest = ? WHERE singleton_id = 1 " +
          "AND schema_version = ? AND mode = 'OPEN' AND epoch = ? " +
          "AND participant_manifest_digest = ? AND freeze_id IS NULL " +
          "AND freeze_owner_instance_id IS NULL AND freeze_owner_host IS NULL " +
          "AND freeze_owner_pid IS NULL AND freeze_started_at IS NULL",
      )
      .run(
        CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST,
        STORAGE_SCHEMA_VERSION,
        state.epoch,
        HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST,
      );
    if (Number(update.changes) !== 1) {
      fail(
        "manifest digest compare-and-swap did not update exactly one state row",
      );
    }

    database.exec("COMMIT");
    transactionOpen = false;
    return {
      disposition: "migrated",
      receiptId,
      databaseUuid,
      epoch: state.epoch,
      migratedAt,
    };
  } catch (error) {
    if (transactionOpen) {
      try {
        database.exec("ROLLBACK");
      } catch {
        // The transaction may already have been rolled back by SQLite.
      }
    }
    throw error;
  } finally {
    database.close();
  }
}
