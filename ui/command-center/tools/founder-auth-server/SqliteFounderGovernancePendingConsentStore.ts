import { createHash, timingSafeEqual } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { chmodSync, existsSync, lstatSync } from "node:fs";
import { dirname, isAbsolute } from "node:path";
import {
  FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
  canonicalizeFounderGovernanceJson,
  createFounderGovernanceApprovalSnapshot,
  hasFounderGovernanceControlCharacters,
  validateFounderGovernancePolicyRevision,
  type FounderGovernanceApprovalIntent,
} from "../auth-contracts/FounderGovernanceApproval.js";
import {
  FOUNDER_GOVERNANCE_PENDING_CONSENT_MAX_LIFETIME_MS,
  FOUNDER_GOVERNANCE_PENDING_CONSENT_SCHEMA_VERSION,
  type FounderGovernancePendingConsentCreate,
  type FounderGovernancePendingConsentRecord,
  type FounderGovernancePendingConsentStore,
} from "../auth-contracts/FounderGovernancePendingConsent.js";

const SCHEMA_VERSION = 1;
const MAX_ACTIVE_PENDING_CONSENTS = 256;
const TABLE_NAME = "founder_governance_pending_consents";
const CONSENT_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const SESSION_ID_PATTERN = /^[a-f0-9]{32}$/u;
const CHALLENGE_PATTERN = /^[A-Za-z0-9_-]{43}$/u;
const DIGEST_PATTERN = /^[a-f0-9]{64}$/u;

interface PendingConsentRow {
  readonly consent_id: string;
  readonly challenge_digest: string;
  readonly founder_id: string;
  readonly founder_session_id: string;
  readonly created_at_ms: number;
  readonly expires_at_ms: number;
  readonly record_json: string;
  readonly consumed_at_ms: number | null;
}

interface SnapshottedCreate {
  readonly record: FounderGovernancePendingConsentRecord;
  readonly challengeDigest: string;
}

/**
 * Durable, single-host store for Founder consent challenges.
 *
 * Only a SHA-256 digest of the challenge is persisted. Intent and identity
 * metadata are immutable after insertion; the only permitted state transition
 * is one atomic NULL -> consumed_at_ms update. Expired evidence is retained.
 * Windows ACLs are deliberately not modified by this class.
 */
export class SqliteFounderGovernancePendingConsentStore implements FounderGovernancePendingConsentStore {
  private readonly database: DatabaseSync;
  private closed = false;

  constructor(databasePath: string) {
    if (
      typeof databasePath !== "string" ||
      !isAbsolute(databasePath) ||
      databasePath === ":memory:"
    ) {
      throw new Error(
        "Founder governance pending consent store requires an absolute persistent SQLite path",
      );
    }

    const directory = lstatSync(dirname(databasePath));
    if (!directory.isDirectory() || directory.isSymbolicLink()) {
      throw new Error(
        "Founder governance pending consent database directory must be a real directory",
      );
    }
    if (process.platform !== "win32" && (directory.mode & 0o077) !== 0) {
      throw new Error(
        "Founder governance pending consent database directory must be private",
      );
    }

    if (existsSync(databasePath)) {
      const file = lstatSync(databasePath);
      if (!file.isFile() || file.isSymbolicLink()) {
        throw new Error(
          "Founder governance pending consent database must be a regular file",
        );
      }
      if (process.platform !== "win32" && (file.mode & 0o077) !== 0) {
        throw new Error(
          "Founder governance pending consent database must be private",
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
          { user_version: number } | undefined;
        const version = Number(row?.user_version ?? 0);
        if (version > SCHEMA_VERSION) {
          throw new Error(
            "Founder governance pending consent database schema is newer than this application",
          );
        }

        if (version === 0) {
          this.database.exec(
            `CREATE TABLE ${TABLE_NAME} (` +
              "consent_id TEXT PRIMARY KEY CHECK (length(consent_id) = 36), " +
              "challenge_digest TEXT NOT NULL UNIQUE CHECK (length(challenge_digest) = 64), " +
              "founder_id TEXT NOT NULL CHECK (length(founder_id) BETWEEN 1 AND 128), " +
              "founder_session_id TEXT NOT NULL CHECK (length(founder_session_id) = 32), " +
              "created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0), " +
              "expires_at_ms INTEGER NOT NULL, " +
              "record_json TEXT NOT NULL CHECK (json_valid(record_json)), " +
              "consumed_at_ms INTEGER, " +
              "CHECK (expires_at_ms > created_at_ms), " +
              "CHECK (expires_at_ms - created_at_ms <= 60000), " +
              "CHECK (consumed_at_ms IS NULL OR " +
              "(consumed_at_ms >= created_at_ms AND consumed_at_ms < expires_at_ms))" +
              ")",
          );
          this.database.exec(
            `CREATE INDEX idx_founder_governance_pending_consent_expiry ` +
              `ON ${TABLE_NAME}(expires_at_ms)`,
          );
          this.database.exec(
            `CREATE TRIGGER founder_governance_pending_consents_immutable ` +
              `BEFORE UPDATE ON ${TABLE_NAME} ` +
              "WHEN OLD.consumed_at_ms IS NOT NULL " +
              "OR NEW.consumed_at_ms IS NULL " +
              "OR NEW.consent_id IS NOT OLD.consent_id " +
              "OR NEW.challenge_digest IS NOT OLD.challenge_digest " +
              "OR NEW.founder_id IS NOT OLD.founder_id " +
              "OR NEW.founder_session_id IS NOT OLD.founder_session_id " +
              "OR NEW.created_at_ms IS NOT OLD.created_at_ms " +
              "OR NEW.expires_at_ms IS NOT OLD.expires_at_ms " +
              "OR NEW.record_json IS NOT OLD.record_json " +
              "OR NEW.consumed_at_ms < OLD.created_at_ms " +
              "OR NEW.consumed_at_ms >= OLD.expires_at_ms " +
              "BEGIN SELECT RAISE(ABORT, " +
              "'Founder governance pending consent is immutable except one-time consumption'); END",
          );
          this.database.exec(
            `CREATE TRIGGER founder_governance_pending_consents_no_delete ` +
              `BEFORE DELETE ON ${TABLE_NAME} ` +
              "BEGIN SELECT RAISE(ABORT, " +
              "'Founder governance pending consent evidence cannot be deleted'); END",
          );
          this.database.exec("PRAGMA user_version = 1");
        } else {
          this.database.prepare(
            `SELECT consent_id, challenge_digest, founder_id, founder_session_id, ` +
              `created_at_ms, expires_at_ms, record_json, consumed_at_ms ` +
              `FROM ${TABLE_NAME} LIMIT 0`,
          );
          const triggers = this.database
            .prepare(
              "SELECT COUNT(*) AS count FROM sqlite_master " +
                "WHERE type = 'trigger' AND name IN (?, ?)",
            )
            .get(
              "founder_governance_pending_consents_immutable",
              "founder_governance_pending_consents_no_delete",
            ) as { count: number | bigint };
          if (Number(triggers.count) !== 2) {
            throw new Error(
              "Founder governance pending consent database is missing required immutability triggers",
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

  create(input: FounderGovernancePendingConsentCreate): boolean {
    if (this.closed) return false;
    const snapshot = snapshotCreateInput(input);
    if (!snapshot) return false;

    try {
      this.database.exec("BEGIN IMMEDIATE");
      const count = this.database
        .prepare(
          `SELECT COUNT(*) AS count FROM ${TABLE_NAME} ` +
            "WHERE consumed_at_ms IS NULL AND expires_at_ms > ?",
        )
        .get(snapshot.record.createdAt) as { count: number | bigint };
      if (Number(count.count) >= MAX_ACTIVE_PENDING_CONSENTS) {
        this.database.exec("COMMIT");
        return false;
      }

      const result = this.database
        .prepare(
          `INSERT OR IGNORE INTO ${TABLE_NAME} ` +
            "(consent_id, challenge_digest, founder_id, founder_session_id, " +
            "created_at_ms, expires_at_ms, record_json, consumed_at_ms) " +
            "VALUES (?, ?, ?, ?, ?, ?, ?, NULL)",
        )
        .run(
          snapshot.record.consentId,
          snapshot.challengeDigest,
          snapshot.record.founderId,
          snapshot.record.founderSessionId,
          snapshot.record.createdAt,
          snapshot.record.expiresAt,
          JSON.stringify(snapshot.record),
        );
      this.database.exec("COMMIT");
      return Number(result.changes) === 1;
    } catch {
      try {
        this.database.exec("ROLLBACK");
      } catch {
        // Preserve the storage failure.
      }
      throw new Error(
        "Founder governance pending consent could not be persisted",
      );
    }
  }

  getPending(
    consentId: string,
    founderId: string,
    founderSessionId: string,
    now: number,
  ): FounderGovernancePendingConsentRecord | null {
    if (
      this.closed ||
      !isValidConsentId(consentId) ||
      !isValidFounderId(founderId) ||
      !isValidSessionId(founderSessionId) ||
      !isValidClock(now)
    ) {
      return null;
    }

    try {
      const row = this.database
        .prepare(
          `SELECT consent_id, challenge_digest, founder_id, founder_session_id, ` +
            `created_at_ms, expires_at_ms, record_json, consumed_at_ms ` +
            `FROM ${TABLE_NAME} WHERE consent_id = ? AND founder_id = ? ` +
            "AND founder_session_id = ? AND consumed_at_ms IS NULL " +
            "AND created_at_ms <= ? AND expires_at_ms > ?",
        )
        .get(consentId, founderId, founderSessionId, now, now) as unknown as
        PendingConsentRow | undefined;
      return row ? decodePendingConsentRow(row) : null;
    } catch {
      throw new Error("Founder governance pending consent could not be read");
    }
  }

  consumeOnce(
    consentId: string,
    challenge: string,
    founderId: string,
    founderSessionId: string,
    now: number,
  ): FounderGovernancePendingConsentRecord | null {
    if (
      this.closed ||
      !isValidConsentId(consentId) ||
      !isValidChallenge(challenge) ||
      !isValidFounderId(founderId) ||
      !isValidSessionId(founderSessionId) ||
      !isValidClock(now)
    ) {
      return null;
    }

    const challengeDigest = hashChallenge(challenge);
    try {
      this.database.exec("BEGIN IMMEDIATE");
      const row = this.database
        .prepare(
          `SELECT consent_id, challenge_digest, founder_id, founder_session_id, ` +
            `created_at_ms, expires_at_ms, record_json, consumed_at_ms ` +
            `FROM ${TABLE_NAME} WHERE consent_id = ? AND founder_id = ? ` +
            "AND founder_session_id = ?",
        )
        .get(consentId, founderId, founderSessionId) as unknown as
        PendingConsentRow | undefined;
      if (!row || row.consumed_at_ms !== null) {
        this.database.exec("COMMIT");
        return null;
      }

      const record = decodePendingConsentRow(row);
      if (
        !record ||
        now < record.createdAt ||
        now >= record.expiresAt ||
        !isValidDigest(row.challenge_digest) ||
        !timingSafeEqual(
          Buffer.from(row.challenge_digest, "hex"),
          Buffer.from(challengeDigest, "hex"),
        )
      ) {
        this.database.exec("COMMIT");
        return null;
      }

      const result = this.database
        .prepare(
          `UPDATE ${TABLE_NAME} SET consumed_at_ms = ? ` +
            "WHERE consent_id = ? AND founder_id = ? AND founder_session_id = ? " +
            "AND challenge_digest = ? AND consumed_at_ms IS NULL " +
            "AND created_at_ms <= ? AND expires_at_ms > ?",
        )
        .run(
          now,
          consentId,
          founderId,
          founderSessionId,
          challengeDigest,
          now,
          now,
        );
      this.database.exec("COMMIT");
      return Number(result.changes) === 1 ? record : null;
    } catch {
      try {
        this.database.exec("ROLLBACK");
      } catch {
        // Preserve the storage failure.
      }
      throw new Error(
        "Founder governance pending consent could not be consumed",
      );
    }
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.database.close();
  }
}

function snapshotCreateInput(input: unknown): SnapshottedCreate | null {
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
      "consentId",
      "challenge",
      "founderId",
      "founderSessionId",
      "intent",
      "policyRevision",
      "createdAt",
      "expiresAt",
    ];
    const keys = Reflect.ownKeys(input);
    if (
      keys.length !== expectedKeys.length ||
      keys.some((key) => typeof key !== "string" || !expectedKeys.includes(key))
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
      !isValidConsentId(values.consentId) ||
      !isValidChallenge(values.challenge) ||
      !isValidFounderId(values.founderId) ||
      !isValidSessionId(values.founderSessionId) ||
      !isValidClock(values.createdAt) ||
      !isValidClock(values.expiresAt) ||
      (values.expiresAt as number) <= (values.createdAt as number) ||
      (values.expiresAt as number) - (values.createdAt as number) >
        FOUNDER_GOVERNANCE_PENDING_CONSENT_MAX_LIFETIME_MS
    ) {
      return null;
    }
    validateFounderGovernancePolicyRevision(values.policyRevision);

    const canonicalIntent = canonicalizeFounderGovernanceJson(values.intent);
    const intent = JSON.parse(
      canonicalIntent,
    ) as FounderGovernanceApprovalIntent;
    const snapshot = createFounderGovernanceApprovalSnapshot(
      intent,
      values.policyRevision,
    );
    const record: FounderGovernancePendingConsentRecord = deepFreezeJson({
      schemaVersion: FOUNDER_GOVERNANCE_PENDING_CONSENT_SCHEMA_VERSION,
      consentId: values.consentId as string,
      founderId: values.founderId as string,
      founderSessionId: values.founderSessionId as string,
      intent,
      requestDigest: snapshot.requestDigest,
      canonicalizationVersion:
        FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
      policyRevision: values.policyRevision as string,
      createdAt: values.createdAt as number,
      expiresAt: values.expiresAt as number,
    });

    return {
      record,
      challengeDigest: hashChallenge(values.challenge as string),
    };
  } catch {
    return null;
  }
}

function decodePendingConsentRow(
  row: PendingConsentRow,
): FounderGovernancePendingConsentRecord | null {
  try {
    const parsed: unknown = JSON.parse(row.record_json);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed) ||
      (Object.getPrototypeOf(parsed) !== Object.prototype &&
        Object.getPrototypeOf(parsed) !== null)
    ) {
      return null;
    }
    const values = parsed as Record<string, unknown>;
    const expectedKeys = [
      "schemaVersion",
      "consentId",
      "founderId",
      "founderSessionId",
      "intent",
      "requestDigest",
      "canonicalizationVersion",
      "policyRevision",
      "createdAt",
      "expiresAt",
    ];
    const keys = Reflect.ownKeys(parsed);
    if (
      keys.length !== expectedKeys.length ||
      keys.some((key) => typeof key !== "string" || !expectedKeys.includes(key))
    ) {
      return null;
    }

    if (
      !isValidDigest(row.challenge_digest) ||
      row.consumed_at_ms !== null ||
      values.schemaVersion !==
        FOUNDER_GOVERNANCE_PENDING_CONSENT_SCHEMA_VERSION ||
      !isValidConsentId(values.consentId) ||
      !isValidFounderId(values.founderId) ||
      !isValidSessionId(values.founderSessionId) ||
      !isValidDigest(values.requestDigest) ||
      values.canonicalizationVersion !==
        FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION ||
      !isValidFounderId(values.policyRevision) ||
      !isValidClock(values.createdAt) ||
      !isValidClock(values.expiresAt) ||
      (values.expiresAt as number) <= (values.createdAt as number) ||
      (values.expiresAt as number) - (values.createdAt as number) >
        FOUNDER_GOVERNANCE_PENDING_CONSENT_MAX_LIFETIME_MS ||
      values.consentId !== row.consent_id ||
      values.founderId !== row.founder_id ||
      values.founderSessionId !== row.founder_session_id ||
      values.createdAt !== Number(row.created_at_ms) ||
      values.expiresAt !== Number(row.expires_at_ms)
    ) {
      return null;
    }
    validateFounderGovernancePolicyRevision(values.policyRevision);

    const canonicalIntent = canonicalizeFounderGovernanceJson(values.intent);
    const intent = JSON.parse(
      canonicalIntent,
    ) as FounderGovernanceApprovalIntent;
    const snapshot = createFounderGovernanceApprovalSnapshot(
      intent,
      values.policyRevision,
    );
    if (snapshot.requestDigest !== values.requestDigest) return null;

    return deepFreezeJson({
      schemaVersion: FOUNDER_GOVERNANCE_PENDING_CONSENT_SCHEMA_VERSION,
      consentId: values.consentId as string,
      founderId: values.founderId as string,
      founderSessionId: values.founderSessionId as string,
      intent,
      requestDigest: values.requestDigest as string,
      canonicalizationVersion:
        FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
      policyRevision: values.policyRevision as string,
      createdAt: values.createdAt as number,
      expiresAt: values.expiresAt as number,
    });
  } catch {
    return null;
  }
}

function deepFreezeJson<T>(value: T): T {
  if (typeof value !== "object" || value === null || Object.isFrozen(value)) {
    return value;
  }
  for (const child of Object.values(value)) deepFreezeJson(child);
  return Object.freeze(value);
}

function hashChallenge(challenge: string): string {
  return createHash("sha256").update(challenge, "utf8").digest("hex");
}

function isValidConsentId(value: unknown): value is string {
  return typeof value === "string" && CONSENT_ID_PATTERN.test(value);
}

function isValidChallenge(value: unknown): value is string {
  if (typeof value !== "string" || !CHALLENGE_PATTERN.test(value)) return false;
  const bytes = Buffer.from(value, "base64url");
  return bytes.byteLength === 32 && bytes.toString("base64url") === value;
}

function isValidSessionId(value: unknown): value is string {
  return typeof value === "string" && SESSION_ID_PATTERN.test(value);
}

function isValidFounderId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 128 &&
    value.trim() === value &&
    !hasFounderGovernanceControlCharacters(value)
  );
}

function isValidDigest(value: unknown): value is string {
  return typeof value === "string" && DIGEST_PATTERN.test(value);
}

function isValidClock(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}
