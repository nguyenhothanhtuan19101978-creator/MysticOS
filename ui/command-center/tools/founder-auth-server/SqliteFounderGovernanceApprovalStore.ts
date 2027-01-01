import { DatabaseSync } from "node:sqlite";
import { chmodSync, existsSync, lstatSync } from "node:fs";
import { dirname, isAbsolute } from "node:path";
import {
  FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
  FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM,
  FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS,
  FOUNDER_GOVERNANCE_APPROVAL_SCHEMA_VERSION,
  FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM,
  hasFounderGovernanceControlCharacters,
  type FounderGovernanceApprovalLedger,
  type FounderGovernanceApprovalRecord,
} from "../auth-contracts/FounderGovernanceApproval.js";

const SCHEMA_VERSION = 1;
const APPROVAL_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const SESSION_ID_PATTERN = /^[a-f0-9]{32}$/u;
const NONCE_PATTERN = /^[a-f0-9]{64}$/u;
const DIGEST_PATTERN = /^[a-f0-9]{64}$/u;
const SIGNATURE_PATTERN = /^[A-Za-z0-9_-]{86}$/u;

interface ApprovalRow {
  readonly approval_id: string;
  readonly nonce: string;
  readonly expires_at_ms: number;
  readonly record_json: string;
  readonly consumed_at_ms: number | null;
}

/**
 * Durable, single-host Founder governance approval ledger.
 *
 * Approval data is immutable after insertion. The only permitted state change
 * is one atomic NULL -> consumed_at_ms transition. Expired rows are retained:
 * pruning/retention is a separate policy and must not silently weaken replay
 * evidence. Windows ACLs are deliberately not modified by this class; the
 * caller must supply a pre-existing directory protected by deployment policy.
 */
export class SqliteFounderGovernanceApprovalStore
  implements FounderGovernanceApprovalLedger
{
  private readonly database!: DatabaseSync;
  private closed = false;

  constructor(databasePath: string) {
    if (
      typeof databasePath !== "string" ||
      !isAbsolute(databasePath) ||
      databasePath === ":memory:"
    ) {
      throw new Error(
        "Founder governance approval store requires an absolute persistent SQLite path",
      );
    }

    const directory = lstatSync(dirname(databasePath));
    if (!directory.isDirectory() || directory.isSymbolicLink()) {
      throw new Error(
        "Founder governance approval database directory must be a real directory",
      );
    }
    if (process.platform !== "win32" && (directory.mode & 0o077) !== 0) {
      throw new Error(
        "Founder governance approval database directory must be private",
      );
    }

    if (existsSync(databasePath)) {
      const file = lstatSync(databasePath);
      if (!file.isFile() || file.isSymbolicLink()) {
        throw new Error(
          "Founder governance approval database must be a regular file",
        );
      }
      if (process.platform !== "win32" && (file.mode & 0o077) !== 0) {
        throw new Error(
          "Founder governance approval database must be private",
        );
      }
    }

    const previousUmask = process.umask(0o077);
    let opened: DatabaseSync | undefined;
    try {
      opened = new DatabaseSync(databasePath);
      this.database = opened;
      this.database.exec("PRAGMA journal_mode = WAL");
      this.database.exec("PRAGMA synchronous = FULL");
      this.database.exec("PRAGMA busy_timeout = 5000");
      this.database.exec("BEGIN IMMEDIATE");
      try {
        const row = this.database.prepare("PRAGMA user_version").get() as
          | { user_version: number }
          | undefined;
        const version = Number(row?.user_version ?? 0);
        if (version > SCHEMA_VERSION) {
          throw new Error(
            "Founder governance approval database schema is newer than this application",
          );
        }
        if (version === 0) {
          this.database.exec(
            "CREATE TABLE founder_governance_approvals (" +
              "approval_id TEXT PRIMARY KEY CHECK (length(approval_id) = 36), " +
              "nonce TEXT NOT NULL UNIQUE CHECK (length(nonce) = 64), " +
              "expires_at_ms INTEGER NOT NULL, " +
              "record_json TEXT NOT NULL CHECK (json_valid(record_json)), " +
              "consumed_at_ms INTEGER, " +
              "CHECK (expires_at_ms > 0), " +
              "CHECK (consumed_at_ms IS NULL OR " +
              "(consumed_at_ms >= 0 AND consumed_at_ms < expires_at_ms))" +
              ")",
          );
          this.database.exec(
            "CREATE INDEX idx_founder_governance_approval_expiry " +
              "ON founder_governance_approvals(expires_at_ms)",
          );
          this.database.exec(
            "CREATE TRIGGER founder_governance_approvals_immutable " +
              "BEFORE UPDATE ON founder_governance_approvals " +
              "WHEN OLD.consumed_at_ms IS NOT NULL " +
              "OR NEW.consumed_at_ms IS NULL " +
              "OR NEW.approval_id IS NOT OLD.approval_id " +
              "OR NEW.nonce IS NOT OLD.nonce " +
              "OR NEW.expires_at_ms IS NOT OLD.expires_at_ms " +
              "OR NEW.record_json IS NOT OLD.record_json " +
              "BEGIN SELECT RAISE(ABORT, " +
              "'Founder governance approval is immutable except one-time consumption'); END",
          );
          this.database.exec(
            "CREATE TRIGGER founder_governance_approvals_no_delete " +
              "BEFORE DELETE ON founder_governance_approvals " +
              "BEGIN SELECT RAISE(ABORT, " +
              "'Founder governance approvals cannot be deleted'); END",
          );
          this.database.exec("PRAGMA user_version = 1");
        } else {
          // Fail at open time if a nominally v1 database is missing its table.
          this.database.prepare(
            "SELECT approval_id, nonce, expires_at_ms, record_json, consumed_at_ms " +
              "FROM founder_governance_approvals LIMIT 0",
          );
          const triggers = this.database
            .prepare(
              "SELECT COUNT(*) AS count FROM sqlite_master " +
                "WHERE type = 'trigger' AND name IN (?, ?)",
            )
            .get(
              "founder_governance_approvals_immutable",
              "founder_governance_approvals_no_delete",
            ) as { count: number | bigint };
          if (Number(triggers.count) !== 2) {
            throw new Error(
              "Founder governance approval database is missing required immutability triggers",
            );
          }
        }
        this.database.exec("COMMIT");
      } catch (error) {
        try {
          this.database.exec("ROLLBACK");
        } catch {
          // Preserve the initialization failure.
        }
        throw error;
      }

      if (process.platform !== "win32") {
        chmodSync(databasePath, 0o600);
        for (const suffix of ["-wal", "-shm"]) {
          if (existsSync(databasePath + suffix)) {
            chmodSync(databasePath + suffix, 0o600);
          }
        }
      }
    } catch (error) {
      opened?.close();
      throw error;
    } finally {
      process.umask(previousUmask);
    }
  }

  create(input: FounderGovernanceApprovalRecord): boolean {
    if (this.closed) return false;

    const record = snapshotApprovalRecord(input);
    if (!record) return false;

    this.database.exec("BEGIN IMMEDIATE");
    try {
      const result = this.database
        .prepare(
          "INSERT OR IGNORE INTO founder_governance_approvals " +
            "(approval_id, nonce, expires_at_ms, record_json, consumed_at_ms) " +
            "VALUES (?, ?, ?, ?, NULL)",
        )
        .run(
          record.approvalId,
          record.nonce,
          record.expiresAt,
          JSON.stringify(record),
        );
      this.database.exec("COMMIT");
      return Number(result.changes) === 1;
    } catch {
      try {
        this.database.exec("ROLLBACK");
      } catch {
        // Preserve the storage failure.
      }
      throw new Error("Founder governance approval could not be persisted");
    }
  }

  get(approvalId: string): FounderGovernanceApprovalRecord | null {
    if (this.closed || !isValidApprovalId(approvalId)) return null;

    try {
      const row = this.database
        .prepare(
          "SELECT approval_id, nonce, expires_at_ms, record_json, consumed_at_ms " +
            "FROM founder_governance_approvals WHERE approval_id = ?",
        )
        .get(approvalId) as ApprovalRow | undefined;
      return row ? decodeApprovalRow(row) : null;
    } catch {
      return null;
    }
  }

  consumeOnce(
    approvalId: string,
    nonce: string,
    now: number,
  ): FounderGovernanceApprovalRecord | null {
    if (
      this.closed ||
      !isValidApprovalId(approvalId) ||
      typeof nonce !== "string" ||
      !NONCE_PATTERN.test(nonce) ||
      !Number.isSafeInteger(now) ||
      now < 0
    ) {
      return null;
    }

    this.database.exec("BEGIN IMMEDIATE");
    try {
      const row = this.database
        .prepare(
          "SELECT approval_id, nonce, expires_at_ms, record_json, consumed_at_ms " +
            "FROM founder_governance_approvals " +
            "WHERE approval_id = ? AND nonce = ? " +
            "AND consumed_at_ms IS NULL AND expires_at_ms > ?",
        )
        .get(approvalId, nonce, now) as ApprovalRow | undefined;

      if (!row) {
        this.database.exec("COMMIT");
        return null;
      }

      const record = decodeApprovalRow(row);
      if (!record || now < record.approvedAt) {
        this.database.exec("COMMIT");
        return null;
      }

      const result = this.database
        .prepare(
          "UPDATE founder_governance_approvals SET consumed_at_ms = ? " +
            "WHERE approval_id = ? AND nonce = ? " +
            "AND consumed_at_ms IS NULL AND expires_at_ms > ?",
        )
        .run(now, approvalId, nonce, now);

      this.database.exec("COMMIT");
      return Number(result.changes) === 1 ? record : null;
    } catch {
      try {
        this.database.exec("ROLLBACK");
      } catch {
        // Preserve the storage failure.
      }
      throw new Error("Founder governance approval could not be consumed");
    }
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.database.close();
  }
}

function snapshotApprovalRecord(
  input: unknown,
): FounderGovernanceApprovalRecord | null {
  try {
    if (
      typeof input !== "object" ||
      input === null ||
      Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype &&
        Object.getPrototypeOf(input) !== null)
    ) {
      return null;
    }

    const expectedKeys = [
      "schemaVersion",
      "approvalId",
      "founderId",
      "founderSessionId",
      "action",
      "resource",
      "requestDigest",
      "digestAlgorithm",
      "canonicalizationVersion",
      "policyRevision",
      "approvedAt",
      "expiresAt",
      "nonce",
      "signatureAlgorithm",
      "signingKeyId",
      "signature",
    ];
    const keys = Reflect.ownKeys(input);
    if (
      keys.length !== expectedKeys.length ||
      keys.some(
        key => typeof key !== "string" || !expectedKeys.includes(key),
      )
    ) {
      return null;
    }

    const values: Record<string, unknown> = {};
    for (const key of expectedKeys) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (
        !descriptor ||
        descriptor.enumerable !== true ||
        !("value" in descriptor)
      ) {
        return null;
      }
      values[key] = descriptor.value;
    }

    if (
      values.schemaVersion !== FOUNDER_GOVERNANCE_APPROVAL_SCHEMA_VERSION ||
      !isValidApprovalId(values.approvalId) ||
      !isBoundedText(values.founderId, 128) ||
      !isValidSessionId(values.founderSessionId) ||
      !isBoundedText(values.action, 128) ||
      !isBoundedText(values.resource, 256) ||
      !isValidDigest(values.requestDigest) ||
      values.digestAlgorithm !== FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM ||
      values.canonicalizationVersion !==
        FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION ||
      !isBoundedText(values.policyRevision, 128) ||
      !Number.isSafeInteger(values.approvedAt) ||
      (values.approvedAt as number) < 0 ||
      !Number.isSafeInteger(values.expiresAt) ||
      (values.expiresAt as number) <= (values.approvedAt as number) ||
      (values.expiresAt as number) - (values.approvedAt as number) >
        FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS ||
      !isValidNonce(values.nonce) ||
      values.signatureAlgorithm !==
        FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM ||
      !isBoundedText(values.signingKeyId, 128) ||
      !isValidSignature(values.signature)
    ) {
      return null;
    }

    return Object.freeze({
      schemaVersion: FOUNDER_GOVERNANCE_APPROVAL_SCHEMA_VERSION,
      approvalId: values.approvalId as string,
      founderId: values.founderId as string,
      founderSessionId: values.founderSessionId as string,
      action: values.action as string,
      resource: values.resource as string,
      requestDigest: values.requestDigest as string,
      digestAlgorithm: FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM,
      canonicalizationVersion:
        FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
      policyRevision: values.policyRevision as string,
      approvedAt: values.approvedAt as number,
      expiresAt: values.expiresAt as number,
      nonce: values.nonce as string,
      signatureAlgorithm: FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM,
      signingKeyId: values.signingKeyId as string,
      signature: values.signature as string,
    });
  } catch {
    return null;
  }
}

function decodeApprovalRow(
  row: ApprovalRow,
): FounderGovernanceApprovalRecord | null {
  try {
    const parsed: unknown = JSON.parse(row.record_json);
    const record = snapshotApprovalRecord(parsed);
    if (
      !record ||
      record.approvalId !== row.approval_id ||
      record.nonce !== row.nonce ||
      record.expiresAt !== Number(row.expires_at_ms)
    ) {
      return null;
    }
    return record;
  } catch {
    return null;
  }
}

function isBoundedText(value: unknown, maximumLength: number): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= maximumLength &&
    value.trim() === value &&
    !hasFounderGovernanceControlCharacters(value)
  );
}

function isValidApprovalId(value: unknown): value is string {
  return typeof value === "string" && APPROVAL_ID_PATTERN.test(value);
}

function isValidSessionId(value: unknown): value is string {
  return typeof value === "string" && SESSION_ID_PATTERN.test(value);
}

function isValidNonce(value: unknown): value is string {
  return typeof value === "string" && NONCE_PATTERN.test(value);
}

function isValidDigest(value: unknown): value is string {
  return typeof value === "string" && DIGEST_PATTERN.test(value);
}

function isValidSignature(value: unknown): value is string {
  if (typeof value !== "string" || !SIGNATURE_PATTERN.test(value)) return false;
  const bytes = Buffer.from(value, "base64url");
  return bytes.byteLength === 64 && bytes.toString("base64url") === value;
}
