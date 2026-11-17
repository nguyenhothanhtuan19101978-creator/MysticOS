import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { ZaloUserProfile } from "./ZaloOAuthService.js";

export interface PendingZaloAuthorization {
  readonly verifier: string;
  readonly challenge: string;
  readonly createdAt: number;
}

export interface ZaloAuthenticationStore {
  countPending(nowMs: number): number;
  addPending(state: string, authorization: PendingZaloAuthorization, expiresAt: number): boolean;
  consumePending(state: string, nowMs: number): PendingZaloAuthorization | null;
  createSession(tokenDigest: string, profile: ZaloUserProfile, expiresAt: number): void;
  getSession(tokenDigest: string, nowMs: number): ZaloUserProfile | null;
  deleteSession(tokenDigest: string): void;
  prune(nowMs: number): void;
  close(): void;
}

/**
 * Durable, single-host Zalo auth store. SQLite transactions make state
 * consumption and session revocation consistent across processes sharing
 * this database file on the same host.
 */
const MAX_PENDING_AUTHORIZATIONS = 1000;

export class SqliteZaloAuthenticationStore implements ZaloAuthenticationStore {
  private readonly database: DatabaseSync;
  private readonly encryptionKey: Buffer;

  constructor(databasePath: string, encryptionKey: Uint8Array) {
    if (!databasePath.trim() || databasePath === ":memory:") {
      throw new Error("Zalo authentication requires a persistent SQLite database path");
    }
    if (encryptionKey.byteLength !== 32) throw new Error("Zalo auth storage encryption key must be 32 bytes");
    this.encryptionKey = Buffer.from(encryptionKey);
    this.database = new DatabaseSync(databasePath);
    try {
      this.database.exec("PRAGMA journal_mode = WAL");
      this.database.exec("PRAGMA busy_timeout = 5000");
      this.database.exec("PRAGMA foreign_keys = ON");
      this.database.exec("BEGIN IMMEDIATE");
      try {
        const versionRow = this.database.prepare("PRAGMA user_version").get() as
          { user_version: number } | undefined;
        const schemaVersion = Number(versionRow?.user_version ?? 0);
        if (schemaVersion > 1) {
          throw new Error("Zalo authentication database schema is newer than this application");
        }
        if (schemaVersion === 0) {
          this.database.exec(`
            CREATE TABLE IF NOT EXISTS zalo_pending_authorizations (
              state TEXT PRIMARY KEY,
              verifier_encrypted TEXT NOT NULL,
              challenge TEXT NOT NULL,
              created_at_ms INTEGER NOT NULL,
              expires_at_ms INTEGER NOT NULL
            )
          `);
          this.database.exec(`
            CREATE INDEX IF NOT EXISTS idx_zalo_pending_expiry
            ON zalo_pending_authorizations(expires_at_ms)
          `);
          this.database.exec(`
            CREATE TABLE IF NOT EXISTS zalo_sessions (
              token_digest TEXT PRIMARY KEY,
              profile_json TEXT NOT NULL,
              expires_at_ms INTEGER NOT NULL
            )
          `);
          this.database.exec(`
            CREATE INDEX IF NOT EXISTS idx_zalo_sessions_expiry
            ON zalo_sessions(expires_at_ms)
          `);
          this.database.exec("PRAGMA user_version = 1");
        }
        this.database.exec("COMMIT");
      } catch (error) {
        this.database.exec("ROLLBACK");
        throw error;
      }
    } catch (error) {
      this.database.close();
      throw error;
    }
  }

  private encryptVerifier(verifier: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", this.encryptionKey, iv);
    const ciphertext = Buffer.concat([cipher.update(verifier, "utf8"), cipher.final()]);
    return [iv.toString("base64"), cipher.getAuthTag().toString("base64"), ciphertext.toString("base64")].join(".");
  }

  private decryptVerifier(value: string): string {
    const [ivText, tagText, ciphertextText] = value.split(".");
    if (!ivText || !tagText || !ciphertextText) throw new Error("Invalid encrypted verifier");
    const decipher = createDecipheriv("aes-256-gcm", this.encryptionKey, Buffer.from(ivText, "base64"));
    decipher.setAuthTag(Buffer.from(tagText, "base64"));
    return Buffer.concat([decipher.update(Buffer.from(ciphertextText, "base64")), decipher.final()]).toString("utf8");
  }

  countPending(nowMs: number): number {
    const row = this.database.prepare(
      "SELECT COUNT(*) AS count FROM zalo_pending_authorizations WHERE expires_at_ms > ?",
    ).get(nowMs) as { count: number | bigint };
    return Number(row.count);
  }

  addPending(state: string, authorization: PendingZaloAuthorization, expiresAt: number): boolean {
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const row = this.database.prepare(
        "SELECT COUNT(*) AS count FROM zalo_pending_authorizations WHERE expires_at_ms > ?",
      ).get(authorization.createdAt) as { count: number | bigint };
      if (Number(row.count) >= MAX_PENDING_AUTHORIZATIONS) {
        this.database.exec("COMMIT");
        return false;
      }
      this.database.prepare(`
        INSERT INTO zalo_pending_authorizations
          (state, verifier_encrypted, challenge, created_at_ms, expires_at_ms)
        VALUES (?, ?, ?, ?, ?)
      `).run(state, this.encryptVerifier(authorization.verifier), authorization.challenge, authorization.createdAt, expiresAt);
      this.database.exec("COMMIT");
      return true;
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Zalo OAuth state could not be persisted");
    }
  }

  consumePending(state: string, nowMs: number): PendingZaloAuthorization | null {
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const row = this.database.prepare(`
        SELECT verifier_encrypted, challenge, created_at_ms
        FROM zalo_pending_authorizations
        WHERE state = ? AND expires_at_ms > ?
      `).get(state, nowMs) as {
        verifier_encrypted: string;
        challenge: string;
        created_at_ms: number;
      } | undefined;
      const authorization = row ? {
        verifier: this.decryptVerifier(row.verifier_encrypted),
        challenge: row.challenge,
        createdAt: Number(row.created_at_ms),
      } : null;
      this.database.prepare("DELETE FROM zalo_pending_authorizations WHERE state = ?").run(state);
      this.database.exec("COMMIT");
      return authorization;
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Zalo OAuth state could not be consumed");
    }
  }

  createSession(tokenDigest: string, profile: ZaloUserProfile, expiresAt: number): void {
    try {
      this.database.prepare(`
        INSERT INTO zalo_sessions (token_digest, profile_json, expires_at_ms)
        VALUES (?, ?, ?)
      `).run(tokenDigest, JSON.stringify(profile), expiresAt);
    } catch {
      throw new Error("Zalo session could not be persisted");
    }
  }

  getSession(tokenDigest: string, nowMs: number): ZaloUserProfile | null {
    const row = this.database.prepare(`
      SELECT profile_json FROM zalo_sessions
      WHERE token_digest = ? AND expires_at_ms > ?
    `).get(tokenDigest, nowMs) as { profile_json: string } | undefined;
    if (!row) {
      this.deleteSession(tokenDigest);
      return null;
    }
    try {
      const profile = JSON.parse(row.profile_json) as ZaloUserProfile;
      if (
        typeof profile.id !== "string" ||
        typeof profile.name !== "string" ||
        (profile.isSensitive !== null && typeof profile.isSensitive !== "boolean") ||
        (profile.pictureUrl !== null && typeof profile.pictureUrl !== "string")
      ) {
        throw new Error("Invalid stored profile");
      }
      return profile;
    } catch {
      this.deleteSession(tokenDigest);
      return null;
    }
  }

  deleteSession(tokenDigest: string): void {
    this.database.prepare("DELETE FROM zalo_sessions WHERE token_digest = ?").run(tokenDigest);
  }

  prune(nowMs: number): void {
    this.database.prepare("DELETE FROM zalo_pending_authorizations WHERE expires_at_ms <= ?").run(nowMs);
    this.database.prepare("DELETE FROM zalo_sessions WHERE expires_at_ms <= ?").run(nowMs);
  }

  close(): void {
    this.database.close();
  }
}
