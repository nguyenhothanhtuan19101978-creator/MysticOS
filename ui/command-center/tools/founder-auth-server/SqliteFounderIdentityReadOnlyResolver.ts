import { createHash } from "node:crypto";
import { existsSync, lstatSync } from "node:fs";
import { dirname, isAbsolute } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { FounderStepUpIdentityResolver } from "../auth-contracts/FounderStepUpProof.js";

const SCHEMA_VERSION = 1;
const GENESIS_HASH = "0".repeat(64);
const REQUIRED_SCHEMA_OBJECTS = [
  "founder_identity_registry",
  "founder_identity_audit",
  "idx_founder_identity_audit_identity",
  "founder_identity_requires_provision_audit",
  "founder_identity_no_delete",
  "founder_identity_one_way_revocation",
  "founder_identity_audit_no_update",
  "founder_identity_audit_no_delete",
] as const;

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

function validateIdentityId(value: string): void {
  if (
    typeof value !== "string" ||
    value.length < 1 ||
    value.length > 128 ||
    value.trim() !== value ||
    Array.from(value).some((character) => {
      const code = character.codePointAt(0) ?? 0;
      return code <= 0x1f || code === 0x7f;
    })
  ) {
    throw new Error(
      "Founder identity ID must be a bounded printable value without surrounding whitespace",
    );
  }
}

function eventHash(event: Omit<AuditRow, "event_hash">): string {
  const canonical = JSON.stringify([
    event.event_id,
    event.identity_id,
    event.event_type,
    event.actor_id,
    event.reason,
    Number(event.occurred_at_ms),
    event.previous_hash,
  ]);
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

/**
 * Read-only, single-host resolver for the shared Founder identity registry.
 * It never creates a database, runs migrations, changes journal mode, or
 * exposes registry mutation operations. The writable Founder owner must keep
 * the WAL sidecars available when this connection is opened.
 */
export class SqliteFounderIdentityReadOnlyResolver implements FounderStepUpIdentityResolver {
  private readonly database: DatabaseSync;
  private closed = false;

  constructor(databasePath: string) {
    if (
      typeof databasePath !== "string" ||
      !isAbsolute(databasePath) ||
      databasePath === ":memory:"
    ) {
      throw new Error(
        "Founder identity resolver requires an existing absolute SQLite path",
      );
    }
    const directoryInfo = lstatSync(dirname(databasePath));
    if (!directoryInfo.isDirectory() || directoryInfo.isSymbolicLink()) {
      throw new Error(
        "Founder identity resolver directory must be a real directory",
      );
    }
    if (process.platform !== "win32" && (directoryInfo.mode & 0o077) !== 0) {
      throw new Error(
        "Founder identity resolver directory permissions must be private",
      );
    }
    if (!existsSync(databasePath)) {
      throw new Error("Founder identity resolver database must already exist");
    }
    const fileInfo = lstatSync(databasePath);
    if (!fileInfo.isFile() || fileInfo.isSymbolicLink()) {
      throw new Error(
        "Founder identity resolver database must be a regular file",
      );
    }
    if (process.platform !== "win32" && (fileInfo.mode & 0o077) !== 0) {
      throw new Error(
        "Founder identity resolver database permissions must be private",
      );
    }

    const database = new DatabaseSync(databasePath, { readOnly: true });
    try {
      database.exec("PRAGMA busy_timeout = 5000");
      database.exec("PRAGMA query_only = ON");
      const versionRow = database.prepare("PRAGMA user_version").get() as
        { user_version: number } | undefined;
      if (Number(versionRow?.user_version ?? 0) !== SCHEMA_VERSION) {
        throw new Error(
          "Founder identity resolver requires the initialized supported registry schema",
        );
      }
      const rows = database
        .prepare(
          "SELECT name FROM sqlite_schema WHERE name IN (" +
            REQUIRED_SCHEMA_OBJECTS.map(() => "?").join(", ") +
            ")",
        )
        .all(...REQUIRED_SCHEMA_OBJECTS) as { name: string }[];
      const names = new Set(rows.map((row) => row.name));
      if (REQUIRED_SCHEMA_OBJECTS.some((name) => !names.has(name))) {
        throw new Error(
          "Founder identity resolver registry schema is incomplete",
        );
      }
    } catch (error) {
      database.close();
      throw error;
    }
    this.database = database;
  }

  async resolve(identityId: string): Promise<{
    readonly id: string;
    readonly type: string;
    readonly verified: boolean;
    readonly active: boolean;
  } | null> {
    try {
      validateIdentityId(identityId);
      this.assertAuditChain();
      const row = this.database
        .prepare(
          `
        SELECT identity_id, identity_type, status, verified
        FROM founder_identity_registry
        WHERE identity_id = ?
      `,
        )
        .get(identityId) as
        | {
            identity_id: string;
            identity_type: string;
            status: string;
            verified: number;
          }
        | undefined;
      if (
        !row ||
        row.identity_type !== "FOUNDER" ||
        row.status !== "ACTIVE" ||
        row.verified !== 1
      )
        return null;
      return {
        id: row.identity_id,
        type: row.identity_type,
        verified: true,
        active: true,
      };
    } catch {
      return null;
    }
  }

  close(): void {
    if (this.closed) return;
    this.database.close();
    this.closed = true;
  }

  private assertAuditChain(): void {
    const rows = this.database
      .prepare(
        `
      SELECT event_id, identity_id, event_type, actor_id, reason,
             occurred_at_ms, previous_hash, event_hash
      FROM founder_identity_audit
      ORDER BY sequence ASC
    `,
      )
      .all() as unknown as AuditRow[];
    let previousHash = GENESIS_HASH;
    for (const row of rows) {
      const event: Omit<AuditRow, "event_hash"> = {
        event_id: row.event_id,
        identity_id: row.identity_id,
        event_type: row.event_type,
        actor_id: row.actor_id,
        reason: row.reason,
        occurred_at_ms: Number(row.occurred_at_ms),
        previous_hash: row.previous_hash,
      };
      if (
        row.previous_hash !== previousHash ||
        eventHash(event) !== row.event_hash
      ) {
        throw new Error("Founder identity audit integrity check failed");
      }
      previousHash = row.event_hash;
    }
  }
}
