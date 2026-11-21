import { DatabaseSync } from "node:sqlite";
import { chmodSync, existsSync, lstatSync } from "node:fs";
import { dirname, isAbsolute } from "node:path";
import type { FounderAuthenticationSessionStore, StoredSession } from "./FounderAuthenticationSessionService.js";

const SCHEMA_VERSION = 1;

/** Shared durable Founder sessions for processes on one host using the same private SQLite file. */
export class SqliteFounderAuthenticationSessionStore implements FounderAuthenticationSessionStore {
  private readonly database!: DatabaseSync;
  private closed = false;

  constructor(databasePath: string) {
    if (!isAbsolute(databasePath) || databasePath === ":memory:") {
      throw new Error("Founder session store requires an absolute persistent SQLite path");
    }
    const directory = lstatSync(dirname(databasePath));
    if (!directory.isDirectory() || directory.isSymbolicLink()) {
      throw new Error("Founder session store directory must be a real directory");
    }
    if (process.platform !== "win32" && (directory.mode & 0o077) !== 0) {
      throw new Error("Founder session store directory must be private");
    }
    if (existsSync(databasePath)) {
      const file = lstatSync(databasePath);
      if (!file.isFile() || file.isSymbolicLink()) {
        throw new Error("Founder session database must be a regular file");
      }
      if (process.platform !== "win32" && (file.mode & 0o077) !== 0) {
        throw new Error("Founder session database must be private");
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
        const row = this.database.prepare("PRAGMA user_version").get() as { user_version: number } | undefined;
        const version = Number(row?.user_version ?? 0);
        if (version > SCHEMA_VERSION) throw new Error("Founder session database schema is newer than this application");
        if (version === 0) {
          this.database.exec(`
            CREATE TABLE founder_auth_sessions (
              token_digest TEXT PRIMARY KEY CHECK(length(token_digest) = 64),
              founder_id TEXT NOT NULL,
              session_id TEXT NOT NULL UNIQUE,
              credential_binding TEXT NOT NULL CHECK(length(credential_binding) = 64),
              authenticated_at_ms INTEGER NOT NULL,
              last_active_at_ms INTEGER NOT NULL
            )
          `);
          this.database.exec("CREATE INDEX idx_founder_auth_sessions_founder ON founder_auth_sessions(founder_id)");
          this.database.exec("PRAGMA user_version = 1");
        }
        this.database.exec("COMMIT");
      } catch (error) {
        this.database.exec("ROLLBACK");
        throw error;
      }
      if (process.platform !== "win32") {
        chmodSync(databasePath, 0o600);
        for (const suffix of ["-wal", "-shm"]) {
          if (existsSync(databasePath + suffix)) chmodSync(databasePath + suffix, 0o600);
        }
      }
    } catch (error) {
      opened?.close();
      throw error;
    } finally {
      process.umask(previousUmask);
    }
  }

  create(key: string, session: StoredSession, now: number, maximumSessions: number, maximumIdleMs: number, maximumLifetimeMs: number): boolean {
    if (this.closed || !/^[a-f0-9]{64}$/.test(key) || !Number.isSafeInteger(now) ||
        !Number.isInteger(maximumSessions) || maximumSessions < 1) return false;
    this.database.exec("BEGIN IMMEDIATE");
    try {
      this.pruneRows(now, maximumIdleMs, maximumLifetimeMs);
      const count = this.database.prepare("SELECT COUNT(*) AS count FROM founder_auth_sessions")
        .get() as { count: number | bigint };
      if (Number(count.count) >= maximumSessions) {
        this.database.exec("COMMIT");
        return false;
      }
      this.database.prepare(`
        INSERT INTO founder_auth_sessions
          (token_digest, founder_id, session_id, credential_binding, authenticated_at_ms, last_active_at_ms)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(key, session.founderId, session.sessionId, session.credentialBinding, session.authenticatedAt, session.lastActiveAt);
      this.database.exec("COMMIT");
      return true;
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Founder session could not be persisted");
    }
  }

  get(key: string): StoredSession | null {
    if (this.closed || !/^[a-f0-9]{64}$/.test(key)) return null;
    const row = this.database.prepare(`
      SELECT founder_id, session_id, credential_binding, authenticated_at_ms, last_active_at_ms
      FROM founder_auth_sessions WHERE token_digest = ?
    `).get(key) as {
      founder_id: string; session_id: string; credential_binding: string;
      authenticated_at_ms: number; last_active_at_ms: number;
    } | undefined;
    return row ? {
      founderId: row.founder_id,
      sessionId: row.session_id,
      credentialBinding: row.credential_binding,
      authenticatedAt: Number(row.authenticated_at_ms),
      lastActiveAt: Number(row.last_active_at_ms),
    } : null;
  }

  touch(key: string, sessionId: string, now: number): boolean {
    if (this.closed || !/^[a-f0-9]{64}$/.test(key) || !Number.isSafeInteger(now)) return false;
    const result = this.database.prepare(`
      UPDATE founder_auth_sessions SET last_active_at_ms = ?
      WHERE token_digest = ? AND session_id = ? AND last_active_at_ms <= ?
    `).run(now, key, sessionId, now);
    return Number(result.changes) === 1;
  }

  delete(key: string): boolean {
    if (this.closed || !/^[a-f0-9]{64}$/.test(key)) return false;
    return Number(this.database.prepare("DELETE FROM founder_auth_sessions WHERE token_digest = ?").run(key).changes) === 1;
  }

  clear(): void {
    if (this.closed) return;
    this.database.exec("DELETE FROM founder_auth_sessions");
  }

  count(): number {
    if (this.closed) return 0;
    const row = this.database.prepare("SELECT COUNT(*) AS count FROM founder_auth_sessions").get() as { count: number | bigint };
    return Number(row.count);
  }

  prune(now: number, maximumIdleMs: number, maximumLifetimeMs: number): void {
    if (this.closed || !Number.isSafeInteger(now)) return;
    this.pruneRows(now, maximumIdleMs, maximumLifetimeMs);
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.database.close();
  }

  private pruneRows(now: number, maximumIdleMs: number, maximumLifetimeMs: number): void {
    this.database.prepare(`
      DELETE FROM founder_auth_sessions
      WHERE last_active_at_ms > ? OR authenticated_at_ms > ?
         OR (? - last_active_at_ms) >= ? OR (? - authenticated_at_ms) >= ?
    `).run(now, now, now, maximumIdleMs, now, maximumLifetimeMs);
  }
}
