import { DatabaseSync } from "node:sqlite";
import { chmodSync, existsSync, lstatSync } from "node:fs";
import { dirname, isAbsolute } from "node:path";

const SCHEMA_VERSION = 1;
const MAX_ACTIVE_NONCES = 4096;
const TABLE_NAME = "founder_governance_service_nonces";

export interface FounderGovernanceServiceNonceStore {
  consumeOnce(nonce: string, expiresAt: number, now: number): boolean;
  close(): void;
}

/** Durable, isolated replay protection for Founder Governance service requests. */
export class SqliteFounderGovernanceServiceNonceStore implements FounderGovernanceServiceNonceStore {
  private readonly database: DatabaseSync;
  private closed = false;

  constructor(databasePath: string) {
    if (!isAbsolute(databasePath) || databasePath === ":memory:") {
      throw new Error(
        "Founder governance nonce store requires an absolute persistent SQLite path",
      );
    }

    const directory = lstatSync(dirname(databasePath));
    if (!directory.isDirectory() || directory.isSymbolicLink()) {
      throw new Error(
        "Founder governance nonce store directory must be a real directory",
      );
    }
    if (process.platform !== "win32" && (directory.mode & 0o077) !== 0) {
      throw new Error(
        "Founder governance nonce store directory must be private",
      );
    }

    if (existsSync(databasePath)) {
      const file = lstatSync(databasePath);
      if (!file.isFile() || file.isSymbolicLink()) {
        throw new Error(
          "Founder governance nonce database must be a regular file",
        );
      }
      if (process.platform !== "win32" && (file.mode & 0o077) !== 0) {
        throw new Error("Founder governance nonce database must be private");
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
            "Founder governance nonce database schema is newer than this application",
          );
        }

        if (version === 0) {
          this.database.exec(`
            CREATE TABLE ${TABLE_NAME} (
              nonce TEXT PRIMARY KEY,
              expires_at_ms INTEGER NOT NULL,
              consumed_at_ms INTEGER NOT NULL
            )
          `);
          this.database.exec(`
            CREATE INDEX idx_founder_governance_service_nonce_expiry
            ON ${TABLE_NAME}(expires_at_ms)
          `);
          this.database.exec("PRAGMA user_version = 1");
        }

        this.database.exec("COMMIT");
      } catch (error) {
        try {
          this.database.exec("ROLLBACK");
        } catch {
          // Preserve the original schema initialization failure.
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

  consumeOnce(nonce: string, expiresAt: number, now: number): boolean {
    if (
      this.closed ||
      !/^[a-f0-9]{64}$/.test(nonce) ||
      !Number.isSafeInteger(expiresAt) ||
      !Number.isSafeInteger(now) ||
      now < 0 ||
      expiresAt <= now
    ) {
      return false;
    }

    this.database.exec("BEGIN IMMEDIATE");
    try {
      this.database
        .prepare(
          `
        DELETE FROM ${TABLE_NAME} WHERE expires_at_ms <= ?
      `,
        )
        .run(now);

      const count = this.database
        .prepare(
          `
        SELECT COUNT(*) AS count
        FROM ${TABLE_NAME}
        WHERE expires_at_ms > ?
      `,
        )
        .get(now) as { count: number | bigint };

      if (Number(count.count) >= MAX_ACTIVE_NONCES) {
        this.database.exec("COMMIT");
        return false;
      }

      const result = this.database
        .prepare(
          `
        INSERT OR IGNORE INTO ${TABLE_NAME}
          (nonce, expires_at_ms, consumed_at_ms)
        VALUES (?, ?, ?)
      `,
        )
        .run(nonce, expiresAt, now);

      this.database.exec("COMMIT");
      return Number(result.changes) === 1;
    } catch {
      try {
        this.database.exec("ROLLBACK");
      } catch {
        // The store remains fail-closed if rollback itself fails.
      }
      throw new Error(
        "Founder governance service request nonce could not be consumed",
      );
    }
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.database.close();
  }
}
