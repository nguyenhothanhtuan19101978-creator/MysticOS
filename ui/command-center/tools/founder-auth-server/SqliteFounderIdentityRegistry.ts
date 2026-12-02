import { createHash, randomBytes } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { isAbsolute, dirname } from "node:path";
import { chmodSync, existsSync, lstatSync } from "node:fs";
import type { FounderStepUpIdentityResolver } from "../auth-contracts/FounderStepUpProof.js";

export type FounderIdentityRegistryStatus = "ACTIVE" | "REVOKED";

export interface FounderIdentityRegistryRecord {
  readonly id: string;
  readonly type: "FOUNDER";
  readonly status: FounderIdentityRegistryStatus;
  readonly verified: boolean;
  readonly verifiedAt: number | null;
  readonly verificationSource: "LOCAL_OPERATOR_ATTESTATION";
  readonly provisionedBy: string;
  readonly provisionedAt: number;
  readonly revokedAt: number | null;
  readonly revocationReason: string | null;
}

export interface ProvisionFounderIdentityInput {
  readonly identityId: string;
  readonly operatorId: string;
  readonly reason: string;
  readonly confirmation: string;
  readonly now?: number;
}

export interface RevokeFounderIdentityInput {
  readonly identityId: string;
  readonly operatorId: string;
  readonly reason: string;
  readonly now?: number;
}

export interface FounderIdentityAuditEvent {
  readonly eventId: string;
  readonly identityId: string;
  readonly eventType: "IDENTITY_PROVISIONED" | "IDENTITY_REVOKED";
  readonly actorId: string;
  readonly reason: string;
  readonly occurredAt: number;
  readonly previousHash: string;
  readonly eventHash: string;
}

interface IdentityRow {
  identity_id: string;
  status: FounderIdentityRegistryStatus;
  verified: number;
  verified_at_ms: number | null;
  verification_source: "LOCAL_OPERATOR_ATTESTATION";
  provisioned_by: string;
  provisioned_at_ms: number;
  revoked_at_ms: number | null;
  revocation_reason: string | null;
}

interface AuditRow {
  event_id: string;
  identity_id: string;
  event_type: "IDENTITY_PROVISIONED" | "IDENTITY_REVOKED";
  actor_id: string;
  reason: string;
  occurred_at_ms: number;
  previous_hash: string;
  event_hash: string;
}

const SCHEMA_VERSION = 1;
const GENESIS_HASH = "0".repeat(64);
const VERIFICATION_SOURCE = "LOCAL_OPERATOR_ATTESTATION" as const;

function validateText(value: string, label: string, maximum: number, minimum = 1): void {
  if (
    typeof value !== "string" ||
    value.length < minimum ||
    value.length > maximum ||
    value.trim() !== value ||
    Array.from(value).some(character => {
      const code = character.codePointAt(0) ?? 0;
      return code <= 0x1f || code === 0x7f;
    })
  ) {
    throw new Error(`${label} must be a bounded printable value without surrounding whitespace`);
  }
}

function validateNow(value: number): void {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error("Founder identity registry timestamp must be a positive safe integer");
  }
}

function eventHash(event: Omit<FounderIdentityAuditEvent, "eventHash">): string {
  const canonical = JSON.stringify([
    event.eventId,
    event.identityId,
    event.eventType,
    event.actorId,
    event.reason,
    event.occurredAt,
    event.previousHash,
  ]);
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

function mapIdentity(row: IdentityRow): FounderIdentityRegistryRecord {
  return {
    id: row.identity_id,
    type: "FOUNDER",
    status: row.status,
    verified: row.verified === 1,
    verifiedAt: row.verified_at_ms === null ? null : Number(row.verified_at_ms),
    verificationSource: row.verification_source,
    provisionedBy: row.provisioned_by,
    provisionedAt: Number(row.provisioned_at_ms),
    revokedAt: row.revoked_at_ms === null ? null : Number(row.revoked_at_ms),
    revocationReason: row.revocation_reason,
  };
}

/**
 * Durable, server-only, single-host Founder identity registry.
 *
 * Verification is based on an explicit local operator attestation, not on
 * browser data or the frontend IdentityService. The database is authoritative
 * only for this operator-managed deployment registry; it is not a third-party
 * identity provider or proof of a person's civil identity.
 */
export class SqliteFounderIdentityRegistry implements FounderStepUpIdentityResolver {
  private readonly database!: DatabaseSync;
  private closed = false;

  constructor(databasePath: string) {
    if (
      typeof databasePath !== "string" ||
      !isAbsolute(databasePath) ||
      databasePath === ":memory:"
    ) {
      throw new Error("Founder identity registry requires an absolute persistent SQLite path");
    }

    const directoryInfo = lstatSync(dirname(databasePath));
    if (!directoryInfo.isDirectory() || directoryInfo.isSymbolicLink()) {
      throw new Error("Founder identity registry directory must be a real directory");
    }
    if (process.platform !== "win32" && (directoryInfo.mode & 0o077) !== 0) {
      throw new Error("Founder identity registry directory permissions must be private");
    }
    if (existsSync(databasePath)) {
      const fileInfo = lstatSync(databasePath);
      if (!fileInfo.isFile() || fileInfo.isSymbolicLink()) {
        throw new Error("Founder identity registry database must be a regular file");
      }
      if (process.platform !== "win32" && (fileInfo.mode & 0o077) !== 0) {
        throw new Error("Founder identity registry database permissions must be private");
      }
    }

    const previousUmask = process.umask(0o077);
    let openedDatabase: DatabaseSync | undefined;
    try {
      openedDatabase = new DatabaseSync(databasePath);
      this.database = openedDatabase;
      this.database.exec("PRAGMA journal_mode = WAL");
      this.database.exec("PRAGMA synchronous = FULL");
      this.database.exec("PRAGMA busy_timeout = 5000");
      this.database.exec("PRAGMA foreign_keys = ON");
      this.database.exec("BEGIN IMMEDIATE");
      try {
        const versionRow = this.database.prepare("PRAGMA user_version").get() as
          { user_version: number } | undefined;
        const version = Number(versionRow?.user_version ?? 0);
        if (version > SCHEMA_VERSION) {
          throw new Error("Founder identity registry schema is newer than this application");
        }
        if (version === 0) {
          this.database.exec(`
            CREATE TABLE founder_identity_registry (
              identity_id TEXT PRIMARY KEY,
              identity_type TEXT NOT NULL CHECK (identity_type = 'FOUNDER'),
              status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
              verified INTEGER NOT NULL CHECK (verified IN (0, 1)),
              verified_at_ms INTEGER,
              verification_source TEXT NOT NULL
                CHECK (verification_source = 'LOCAL_OPERATOR_ATTESTATION'),
              provisioned_by TEXT NOT NULL,
              provisioned_at_ms INTEGER NOT NULL,
              revoked_at_ms INTEGER,
              revocation_reason TEXT,
              CHECK (
                (status = 'ACTIVE' AND revoked_at_ms IS NULL AND revocation_reason IS NULL) OR
                (status = 'REVOKED' AND revoked_at_ms IS NOT NULL AND revocation_reason IS NOT NULL)
              ),
              CHECK (
                (verified = 1 AND verified_at_ms IS NOT NULL) OR
                (verified = 0 AND verified_at_ms IS NULL)
              )
            )
          `);
          this.database.exec(`
            CREATE TABLE founder_identity_audit (
              sequence INTEGER PRIMARY KEY AUTOINCREMENT,
              event_id TEXT NOT NULL UNIQUE,
              identity_id TEXT NOT NULL,
              event_type TEXT NOT NULL CHECK (
                event_type IN ('IDENTITY_PROVISIONED', 'IDENTITY_REVOKED')
              ),
              actor_id TEXT NOT NULL,
              reason TEXT NOT NULL,
              occurred_at_ms INTEGER NOT NULL,
              previous_hash TEXT NOT NULL,
              event_hash TEXT NOT NULL UNIQUE
            )
          `);
          this.database.exec(`
            CREATE INDEX idx_founder_identity_audit_identity
            ON founder_identity_audit(identity_id, sequence)
          `);
          this.database.exec(`
            CREATE TRIGGER founder_identity_requires_provision_audit
            BEFORE INSERT ON founder_identity_registry
            WHEN NOT EXISTS (
              SELECT 1 FROM founder_identity_audit
              WHERE identity_id = NEW.identity_id
                AND event_type = 'IDENTITY_PROVISIONED'
            )
            BEGIN
              SELECT RAISE(ABORT, 'Founder identity provisioning audit event is required');
            END
          `);
          this.database.exec(`
            CREATE TRIGGER founder_identity_no_delete
            BEFORE DELETE ON founder_identity_registry
            BEGIN
              SELECT RAISE(ABORT, 'Founder identity records cannot be deleted');
            END
          `);
          this.database.exec(`
            CREATE TRIGGER founder_identity_one_way_revocation
            BEFORE UPDATE ON founder_identity_registry
            WHEN NOT (
              OLD.status = 'ACTIVE' AND NEW.status = 'REVOKED' AND
              NEW.identity_id = OLD.identity_id AND
              NEW.identity_type = OLD.identity_type AND
              NEW.verified = OLD.verified AND
              NEW.verified_at_ms IS OLD.verified_at_ms AND
              NEW.verification_source = OLD.verification_source AND
              NEW.provisioned_by = OLD.provisioned_by AND
              NEW.provisioned_at_ms = OLD.provisioned_at_ms AND
              OLD.revoked_at_ms IS NULL AND OLD.revocation_reason IS NULL AND
              NEW.revoked_at_ms IS NOT NULL AND NEW.revocation_reason IS NOT NULL AND
              EXISTS (
                SELECT 1 FROM founder_identity_audit
                WHERE identity_id = NEW.identity_id
                  AND event_type = 'IDENTITY_REVOKED'
                  AND occurred_at_ms = NEW.revoked_at_ms
              )
            )
            BEGIN
              SELECT RAISE(ABORT, 'Founder identity updates are immutable except one-way revocation');
            END
          `);
          this.database.exec(`
            CREATE TRIGGER founder_identity_audit_no_update
            BEFORE UPDATE ON founder_identity_audit
            BEGIN
              SELECT RAISE(ABORT, 'Founder identity audit events are immutable');
            END
          `);
          this.database.exec(`
            CREATE TRIGGER founder_identity_audit_no_delete
            BEFORE DELETE ON founder_identity_audit
            BEGIN
              SELECT RAISE(ABORT, 'Founder identity audit events cannot be deleted');
            END
          `);
          this.database.exec("PRAGMA user_version = 1");
        }
        this.database.exec("COMMIT");
      } catch (error) {
        this.database.exec("ROLLBACK");
        throw error;
      }
    } catch (error) {
      openedDatabase?.close();
      throw error;
    } finally {
      process.umask(previousUmask);
    }
    if (process.platform !== "win32") {
      try {
        chmodSync(databasePath, 0o600);
        for (const suffix of ["-wal", "-shm"]) {
          if (existsSync(databasePath + suffix)) chmodSync(databasePath + suffix, 0o600);
        }
      } catch (error) {
        this.database.close();
        this.closed = true;
        throw error;
      }
    }
  }

  provisionFounder(input: ProvisionFounderIdentityInput): FounderIdentityRegistryRecord {
    validateText(input.identityId, "Founder identity ID", 128);
    validateText(input.operatorId, "Operator ID", 128);
    validateText(input.reason, "Provisioning reason", 512, 8);
    validateNow(input.now ?? Date.now());
    if (input.confirmation !== `PROVISION FOUNDER ${input.identityId}`) {
      throw new Error("Founder identity provisioning confirmation did not match");
    }
    const now = input.now ?? Date.now();

    this.database.exec("BEGIN IMMEDIATE");
    try {
      this.assertAuditChain();
      this.appendAudit({
        identityId: input.identityId,
        eventType: "IDENTITY_PROVISIONED",
        actorId: input.operatorId,
        reason: input.reason,
        occurredAt: now,
      });
      this.database.prepare(`
        INSERT INTO founder_identity_registry (
          identity_id, identity_type, status, verified, verified_at_ms,
          verification_source, provisioned_by, provisioned_at_ms,
          revoked_at_ms, revocation_reason
        ) VALUES (?, 'FOUNDER', 'ACTIVE', 1, ?, ?, ?, ?, NULL, NULL)
      `).run(
        input.identityId,
        now,
        VERIFICATION_SOURCE,
        input.operatorId,
        now,
      );
      const row = this.database.prepare(
        "SELECT * FROM founder_identity_registry WHERE identity_id = ?",
      ).get(input.identityId) as unknown as IdentityRow | undefined;
      if (!row) throw new Error("Founder identity registry write could not be verified");
      this.database.exec("COMMIT");
      return mapIdentity(row);
    } catch (error) {
      this.database.exec("ROLLBACK");
      if (error instanceof Error && error.message.startsWith("Founder identity")) throw error;
      throw new Error("Founder identity could not be provisioned; the ID may already exist", { cause: error });
    }
  }

  revokeFounder(input: RevokeFounderIdentityInput): boolean {
    validateText(input.identityId, "Founder identity ID", 128);
    validateText(input.operatorId, "Operator ID", 128);
    validateText(input.reason, "Revocation reason", 512, 8);
    const now = input.now ?? Date.now();
    validateNow(now);

    this.database.exec("BEGIN IMMEDIATE");
    try {
      this.assertAuditChain();
      const current = this.database.prepare(`
        SELECT identity_id FROM founder_identity_registry
        WHERE identity_id = ? AND status = 'ACTIVE'
      `).get(input.identityId);
      if (!current) {
        this.database.exec("COMMIT");
        return false;
      }
      this.appendAudit({
        identityId: input.identityId,
        eventType: "IDENTITY_REVOKED",
        actorId: input.operatorId,
        reason: input.reason,
        occurredAt: now,
      });
      const result = this.database.prepare(`
        UPDATE founder_identity_registry
        SET status = 'REVOKED', revoked_at_ms = ?, revocation_reason = ?
        WHERE identity_id = ? AND status = 'ACTIVE'
      `).run(now, input.reason, input.identityId);
      if (Number(result.changes) !== 1) {
        throw new Error("Founder identity changed during revocation");
      }
      this.database.exec("COMMIT");
      return true;
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Founder identity revocation failed");
    }
  }

  async resolve(identityId: string): Promise<{
    readonly id: string;
    readonly type: string;
    readonly verified: boolean;
    readonly active: boolean;
  } | null> {
    try {
      validateText(identityId, "Founder identity ID", 128);
      this.assertAuditChain();
      const row = this.database.prepare(`
        SELECT identity_id, identity_type, status, verified
        FROM founder_identity_registry
        WHERE identity_id = ?
      `).get(identityId) as {
        identity_id: string;
        identity_type: string;
        status: string;
        verified: number;
      } | undefined;
      if (
        !row ||
        row.identity_type !== "FOUNDER" ||
        row.status !== "ACTIVE" ||
        row.verified !== 1
      ) return null;
      return { id: row.identity_id, type: row.identity_type, verified: true, active: true };
    } catch {
      return null;
    }
  }

  getRecord(identityId: string): FounderIdentityRegistryRecord | null {
    validateText(identityId, "Founder identity ID", 128);
    const row = this.database.prepare(
      "SELECT * FROM founder_identity_registry WHERE identity_id = ?",
    ).get(identityId) as unknown as IdentityRow | undefined;
    return row ? mapIdentity(row) : null;
  }

  getAuditEvents(limit = 100): readonly FounderIdentityAuditEvent[] {
    if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
      throw new Error("Founder identity audit limit must be between 1 and 1000");
    }
    this.assertAuditChain();
    const rows = this.database.prepare(`
      SELECT event_id, identity_id, event_type, actor_id, reason,
             occurred_at_ms, previous_hash, event_hash
      FROM founder_identity_audit
      ORDER BY sequence DESC
      LIMIT ?
    `).all(limit) as unknown as AuditRow[];
    return rows.reverse().map(row => ({
      eventId: row.event_id,
      identityId: row.identity_id,
      eventType: row.event_type,
      actorId: row.actor_id,
      reason: row.reason,
      occurredAt: Number(row.occurred_at_ms),
      previousHash: row.previous_hash,
      eventHash: row.event_hash,
    }));
  }

  verifyAuditIntegrity(): boolean {
    try {
      this.assertAuditChain();
      return true;
    } catch {
      return false;
    }
  }

  close(): void {
    if (this.closed) return;
    this.database.close();
    this.closed = true;
  }

  private appendAudit(input: {
    identityId: string;
    eventType: "IDENTITY_PROVISIONED" | "IDENTITY_REVOKED";
    actorId: string;
    reason: string;
    occurredAt: number;
  }): void {
    const previous = this.database.prepare(
      "SELECT event_hash FROM founder_identity_audit ORDER BY sequence DESC LIMIT 1",
    ).get() as { event_hash: string } | undefined;
    const event: Omit<FounderIdentityAuditEvent, "eventHash"> = {
      eventId: randomBytes(16).toString("hex"),
      identityId: input.identityId,
      eventType: input.eventType,
      actorId: input.actorId,
      reason: input.reason,
      occurredAt: input.occurredAt,
      previousHash: previous?.event_hash ?? GENESIS_HASH,
    };
    this.database.prepare(`
      INSERT INTO founder_identity_audit (
        event_id, identity_id, event_type, actor_id, reason,
        occurred_at_ms, previous_hash, event_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      event.eventId,
      event.identityId,
      event.eventType,
      event.actorId,
      event.reason,
      event.occurredAt,
      event.previousHash,
      eventHash(event),
    );
  }

  private assertAuditChain(): void {
    const rows = this.database.prepare(`
      SELECT event_id, identity_id, event_type, actor_id, reason,
             occurred_at_ms, previous_hash, event_hash
      FROM founder_identity_audit
      ORDER BY sequence ASC
    `).all() as unknown as AuditRow[];
    let previousHash = GENESIS_HASH;
    for (const row of rows) {
      const event: Omit<FounderIdentityAuditEvent, "eventHash"> = {
        eventId: row.event_id,
        identityId: row.identity_id,
        eventType: row.event_type,
        actorId: row.actor_id,
        reason: row.reason,
        occurredAt: Number(row.occurred_at_ms),
        previousHash: row.previous_hash,
      };
      if (row.previous_hash !== previousHash || eventHash(event) !== row.event_hash) {
        throw new Error("Founder identity audit integrity check failed");
      }
      previousHash = row.event_hash;
    }
  }
}
