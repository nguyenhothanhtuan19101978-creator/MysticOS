import { createCipheriv, createDecipheriv, randomBytes, randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { ZaloUserProfile } from "./ZaloOAuthService.js";

export interface PendingZaloAuthorization {
  readonly verifier: string;
  readonly challenge: string;
  readonly createdAt: number;
  readonly pairingDigest?: string;
}

export interface ZaloAuthenticationStore {
  /** Atomically consumes a short-lived Founder step-up nonce across store instances. */
  consumeOnce(nonce: string, expiresAt: number, now: number): Promise<boolean>;
  countPending(nowMs: number): number;
  addPending(state: string, authorization: PendingZaloAuthorization, expiresAt: number): boolean;
  consumePending(state: string, nowMs: number): PendingZaloAuthorization | null;
  createQrPairing(pairingDigest: string, desktopDigest: string, createdAt: number, expiresAt: number): boolean;
  getQrPairingStatus(desktopDigest: string, nowMs: number): "pending" | "paired" | null;
  hasActiveQrPairing(pairingDigest: string, nowMs: number): boolean;
  completeQrPairing(pairingDigest: string, profile: ZaloUserProfile, nowMs: number): boolean;
  consumeQrPairingForDesktop(desktopDigest: string, nowMs: number): ZaloUserProfile | null;
  createSession(tokenDigest: string, profile: ZaloUserProfile, expiresAt: number): void;
  getSession(tokenDigest: string, nowMs: number): ZaloUserProfile | null;
  linkFounderIdentity(zaloUserId: string, founderIdentityId: string, nowMs: number): "linked" | "already-linked" | "conflict";
  getLinkedFounderIdentity(zaloUserId: string): string | null;
  reserveStepUpAttempt(key: string, nowMs: number, windowMs: number, maxAttempts: number): {
    readonly reservationId: string | null;
    readonly retryAfterMs: number | null;
  };
  finishStepUpAttempt(reservationId: string, key: string, nowMs: number, failed: boolean): void;
  getStepUpFailureCount(key: string, nowMs: number, windowMs: number): number;
  recordStepUpFailure(key: string, nowMs: number, windowMs: number): number;
  clearStepUpFailures(key: string): void;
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
        if (schemaVersion > 6) {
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

        const migratedVersionRow = this.database.prepare("PRAGMA user_version").get() as
          { user_version: number } | undefined;
        if (Number(migratedVersionRow?.user_version ?? 0) === 1) {
          this.database.exec(`
            CREATE TABLE IF NOT EXISTS zalo_founder_step_up_nonces (
              nonce TEXT PRIMARY KEY,
              expires_at_ms INTEGER NOT NULL,
              consumed_at_ms INTEGER NOT NULL
            )
          `);
          this.database.exec(`
            CREATE INDEX IF NOT EXISTS idx_zalo_founder_step_up_nonce_expiry
            ON zalo_founder_step_up_nonces(expires_at_ms)
          `);
          this.database.exec("PRAGMA user_version = 2");
        }
        const finalVersionRow = this.database.prepare("PRAGMA user_version").get() as
          { user_version: number } | undefined;
        if (Number(finalVersionRow?.user_version ?? 0) === 2) {
          this.database.exec(`
            CREATE TABLE IF NOT EXISTS zalo_founder_identity_links (
              zalo_user_id TEXT PRIMARY KEY,
              founder_identity_id TEXT NOT NULL UNIQUE,
              linked_at_ms INTEGER NOT NULL
            )
          `);
          this.database.exec("PRAGMA user_version = 3");
        }
        const finalRow = this.database.prepare("PRAGMA user_version").get() as
          { user_version: number } | undefined;
        if (Number(finalRow?.user_version ?? 0) === 3) {
          this.database.exec(`
            CREATE TABLE IF NOT EXISTS zalo_founder_step_up_failures (
              rate_key TEXT PRIMARY KEY,
              window_started_at_ms INTEGER NOT NULL,
              failure_count INTEGER NOT NULL CHECK (failure_count >= 0)
            )
          `);
          this.database.exec("PRAGMA user_version = 4");
        }
        const latestRow = this.database.prepare("PRAGMA user_version").get() as
          { user_version: number } | undefined;
        if (Number(latestRow?.user_version ?? 0) === 4) {
          this.database.exec(`
            CREATE TABLE IF NOT EXISTS zalo_founder_step_up_reservations (
              reservation_id TEXT PRIMARY KEY,
              rate_key TEXT NOT NULL,
              window_started_at_ms INTEGER NOT NULL,
              expires_at_ms INTEGER NOT NULL
            )
          `);
          this.database.exec(`
            CREATE INDEX IF NOT EXISTS idx_zalo_step_up_reservations_key_expiry
            ON zalo_founder_step_up_reservations(rate_key, expires_at_ms)
          `);
          this.database.exec("PRAGMA user_version = 5");
        }
        const pairingVersionRow = this.database.prepare("PRAGMA user_version").get() as
          { user_version: number } | undefined;
        if (Number(pairingVersionRow?.user_version ?? 0) === 5) {
          const pendingColumns = this.database.prepare("PRAGMA table_info(zalo_pending_authorizations)")
            .all() as Array<{ name: string }>;
          if (!pendingColumns.some(column => column.name === "pairing_digest")) {
            this.database.exec("ALTER TABLE zalo_pending_authorizations ADD COLUMN pairing_digest TEXT");
          }
          this.database.exec(`
            CREATE TABLE IF NOT EXISTS zalo_qr_pairings (
              pairing_digest TEXT PRIMARY KEY,
              desktop_digest TEXT NOT NULL UNIQUE,
              created_at_ms INTEGER NOT NULL,
              expires_at_ms INTEGER NOT NULL,
              status TEXT NOT NULL CHECK (status IN ('pending', 'paired')),
              handoff_digest TEXT UNIQUE,
              profile_json TEXT
            )
          `);
          this.database.exec(`
            CREATE INDEX IF NOT EXISTS idx_zalo_qr_pairing_expiry
            ON zalo_qr_pairings(expires_at_ms)
          `);
          this.database.exec("PRAGMA user_version = 6");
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

  async consumeOnce(nonce: string, expiresAt: number, now: number): Promise<boolean> {
    if (
      typeof nonce !== "string" ||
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
      // Expired nonces cannot authenticate an assertion, so they may be
      // removed before inserting. The transaction serializes competing
      // consumers across processes sharing this SQLite database.
      this.database.prepare(
        "DELETE FROM zalo_founder_step_up_nonces WHERE expires_at_ms <= ?",
      ).run(now);
      const result = this.database.prepare(`
        INSERT OR IGNORE INTO zalo_founder_step_up_nonces
          (nonce, expires_at_ms, consumed_at_ms)
        VALUES (?, ?, ?)
      `).run(nonce, expiresAt, now);
      this.database.exec("COMMIT");
      return Number(result.changes) === 1;
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Founder step-up nonce could not be consumed");
    }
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
          (state, verifier_encrypted, challenge, created_at_ms, expires_at_ms, pairing_digest)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(state, this.encryptVerifier(authorization.verifier), authorization.challenge, authorization.createdAt, expiresAt, authorization.pairingDigest ?? null);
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
        SELECT verifier_encrypted, challenge, created_at_ms, pairing_digest
        FROM zalo_pending_authorizations
        WHERE state = ? AND expires_at_ms > ?
      `).get(state, nowMs) as {
        verifier_encrypted: string;
        challenge: string;
        created_at_ms: number;
        pairing_digest: string | null;
      } | undefined;
      const authorization = row ? {
        verifier: this.decryptVerifier(row.verifier_encrypted),
        challenge: row.challenge,
        createdAt: Number(row.created_at_ms),
        ...(row.pairing_digest ? { pairingDigest: row.pairing_digest } : {}),
      } : null;
      this.database.prepare("DELETE FROM zalo_pending_authorizations WHERE state = ?").run(state);
      this.database.exec("COMMIT");
      return authorization;
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Zalo OAuth state could not be consumed");
    }
  }

  createQrPairing(
    pairingDigest: string,
    desktopDigest: string,
    createdAt: number,
    expiresAt: number,
  ): boolean {
    if (!/^[a-f0-9]{64}$/.test(pairingDigest) ||
        !/^[a-f0-9]{64}$/.test(desktopDigest) ||
        !Number.isSafeInteger(createdAt) || createdAt < 0 ||
        !Number.isSafeInteger(expiresAt) || expiresAt <= createdAt ||
        expiresAt - createdAt > 3 * 60 * 1000) {
      throw new Error("Invalid Zalo QR pairing record");
    }
    this.database.exec("BEGIN IMMEDIATE");
    try {
      this.database.prepare("DELETE FROM zalo_qr_pairings WHERE expires_at_ms <= ?").run(createdAt);
      const count = this.database.prepare(
        "SELECT COUNT(*) AS count FROM zalo_qr_pairings WHERE expires_at_ms > ?",
      ).get(createdAt) as { count: number | bigint };
      if (Number(count.count) >= 1000) {
        this.database.exec("COMMIT");
        return false;
      }
      this.database.prepare(`
        INSERT INTO zalo_qr_pairings
          (pairing_digest, desktop_digest, created_at_ms, expires_at_ms, status)
        VALUES (?, ?, ?, ?, 'pending')
      `).run(pairingDigest, desktopDigest, createdAt, expiresAt);
      this.database.exec("COMMIT");
      return true;
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Zalo QR pairing could not be persisted");
    }
  }

  getQrPairingStatus(desktopDigest: string, nowMs: number): "pending" | "paired" | null {
    if (!/^[a-f0-9]{64}$/.test(desktopDigest) || !Number.isSafeInteger(nowMs)) return null;
    const row = this.database.prepare(`
      SELECT status FROM zalo_qr_pairings
      WHERE desktop_digest = ? AND expires_at_ms > ?
    `).get(desktopDigest, nowMs) as { status: "pending" | "paired" } | undefined;
    return row?.status ?? null;
  }

  hasActiveQrPairing(pairingDigest: string, nowMs: number): boolean {
    if (!/^[a-f0-9]{64}$/.test(pairingDigest) || !Number.isSafeInteger(nowMs)) return false;
    const row = this.database.prepare(`
      SELECT 1 AS active FROM zalo_qr_pairings
      WHERE pairing_digest = ? AND expires_at_ms > ?
    `).get(pairingDigest, nowMs) as { active: number } | undefined;
    return row !== undefined;
  }

  completeQrPairing(
    pairingDigest: string,
    profile: ZaloUserProfile,
    nowMs: number,
  ): boolean {
    if (!/^[a-f0-9]{64}$/.test(pairingDigest) ||
        !profile.id || profile.id.length > 128 ||
        !Number.isSafeInteger(nowMs)) return false;
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const result = this.database.prepare(`
        UPDATE zalo_qr_pairings
        SET status = 'paired', profile_json = ?
        WHERE pairing_digest = ? AND status = 'pending' AND expires_at_ms > ?
      `).run(JSON.stringify(profile), pairingDigest, nowMs);
      this.database.exec("COMMIT");
      return Number(result.changes) === 1;
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Zalo QR pairing completion could not be persisted");
    }
  }

  consumeQrPairingForDesktop(desktopDigest: string, nowMs: number): ZaloUserProfile | null {
    if (!/^[a-f0-9]{64}$/.test(desktopDigest) || !Number.isSafeInteger(nowMs)) return null;
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const row = this.database.prepare(`
        SELECT pairing_digest, profile_json FROM zalo_qr_pairings
        WHERE desktop_digest = ? AND status = 'paired' AND expires_at_ms > ?
      `).get(desktopDigest, nowMs) as {
        pairing_digest: string;
        profile_json: string | null;
      } | undefined;
      if (!row?.profile_json) {
        this.database.exec("COMMIT");
        return null;
      }
      this.database.prepare("DELETE FROM zalo_qr_pairings WHERE pairing_digest = ?")
        .run(row.pairing_digest);
      this.database.exec("COMMIT");
      const profile = JSON.parse(row.profile_json) as ZaloUserProfile;
      if (typeof profile.id !== "string" || typeof profile.name !== "string" ||
          (profile.pictureUrl !== null && typeof profile.pictureUrl !== "string") ||
          (profile.isSensitive !== null && typeof profile.isSensitive !== "boolean")) return null;
      return profile;
    } catch {
      this.database.exec("ROLLBACK");
      return null;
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

  linkFounderIdentity(
    zaloUserId: string,
    founderIdentityId: string,
    nowMs: number,
  ): "linked" | "already-linked" | "conflict" {
    if (!zaloUserId || zaloUserId.length > 128 ||
        !founderIdentityId || founderIdentityId.length > 128 ||
        !Number.isSafeInteger(nowMs) || nowMs < 0) {
      throw new Error("Invalid Founder-Zalo identity link");
    }
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const byZalo = this.database.prepare(
        "SELECT founder_identity_id FROM zalo_founder_identity_links WHERE zalo_user_id = ?",
      ).get(zaloUserId) as { founder_identity_id: string } | undefined;
      const byFounder = this.database.prepare(
        "SELECT zalo_user_id FROM zalo_founder_identity_links WHERE founder_identity_id = ?",
      ).get(founderIdentityId) as { zalo_user_id: string } | undefined;
      if (byZalo || byFounder) {
        const same = byZalo?.founder_identity_id === founderIdentityId &&
          byFounder?.zalo_user_id === zaloUserId;
        this.database.exec("COMMIT");
        return same ? "already-linked" : "conflict";
      }
      this.database.prepare(`
        INSERT INTO zalo_founder_identity_links
          (zalo_user_id, founder_identity_id, linked_at_ms)
        VALUES (?, ?, ?)
      `).run(zaloUserId, founderIdentityId, nowMs);
      this.database.exec("COMMIT");
      return "linked";
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Founder-Zalo identity link could not be persisted");
    }
  }

  getLinkedFounderIdentity(zaloUserId: string): string | null {
    const row = this.database.prepare(
      "SELECT founder_identity_id FROM zalo_founder_identity_links WHERE zalo_user_id = ?",
    ).get(zaloUserId) as { founder_identity_id: string } | undefined;
    return row?.founder_identity_id ?? null;
  }


  reserveStepUpAttempt(
    key: string,
    nowMs: number,
    windowMs: number,
    maxAttempts: number,
  ): { readonly reservationId: string | null; readonly retryAfterMs: number | null } {
    if (!key || key.length > 256 || !Number.isSafeInteger(nowMs) || nowMs <= 0 ||
        !Number.isSafeInteger(windowMs) || windowMs < 1 ||
        !Number.isSafeInteger(maxAttempts) || maxAttempts < 1) {
      throw new Error("Invalid Founder step-up attempt reservation");
    }
    const reservationId = randomUUID();
    this.database.exec("BEGIN IMMEDIATE");
    try {
      this.database.prepare(
        "DELETE FROM zalo_founder_step_up_reservations WHERE expires_at_ms <= ?",
      ).run(nowMs);
      const row = this.database.prepare(
        "SELECT window_started_at_ms, failure_count FROM zalo_founder_step_up_failures WHERE rate_key = ?",
      ).get(key) as { window_started_at_ms: number; failure_count: number } | undefined;
      const currentWindow = Boolean(row && nowMs >= Number(row.window_started_at_ms) &&
        nowMs - Number(row.window_started_at_ms) < windowMs);
      const windowStartedAt = currentWindow ? Number(row!.window_started_at_ms) : nowMs;
      const failureCount = currentWindow ? Number(row!.failure_count) : 0;
      if (!currentWindow) {
        this.database.prepare(`
          INSERT INTO zalo_founder_step_up_failures (rate_key, window_started_at_ms, failure_count)
          VALUES (?, ?, 0)
          ON CONFLICT(rate_key) DO UPDATE SET
            window_started_at_ms = excluded.window_started_at_ms,
            failure_count = 0
        `).run(key, nowMs);
      }
      const active = this.database.prepare(`
        SELECT COUNT(*) AS count FROM zalo_founder_step_up_reservations
        WHERE rate_key = ? AND window_started_at_ms = ? AND expires_at_ms > ?
      `).get(key, windowStartedAt, nowMs) as { count: number | bigint };
      if (failureCount + Number(active.count) >= maxAttempts) {
        this.database.exec("COMMIT");
        return {
          reservationId: null,
          retryAfterMs: Math.max(1, windowStartedAt + windowMs - nowMs),
        };
      }
      this.database.prepare(`
        INSERT INTO zalo_founder_step_up_reservations
          (reservation_id, rate_key, window_started_at_ms, expires_at_ms)
        VALUES (?, ?, ?, ?)
      `).run(reservationId, key, windowStartedAt, nowMs + Math.min(windowMs, 30_000));
      this.database.exec("COMMIT");
      return { reservationId, retryAfterMs: null };
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Founder step-up attempt could not be reserved");
    }
  }

  finishStepUpAttempt(reservationId: string, key: string, nowMs: number, failed: boolean): void {
    if (!reservationId || !key || key.length > 256 ||
        !Number.isSafeInteger(nowMs) || nowMs <= 0) {
      throw new Error("Invalid Founder step-up attempt completion");
    }
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const reservation = this.database.prepare(`
        SELECT window_started_at_ms FROM zalo_founder_step_up_reservations
        WHERE reservation_id = ? AND rate_key = ? AND expires_at_ms > ?
      `).get(reservationId, key, nowMs) as { window_started_at_ms: number } | undefined;
      this.database.prepare(
        "DELETE FROM zalo_founder_step_up_reservations WHERE reservation_id = ?",
      ).run(reservationId);
      if (reservation) {
        const current = this.database.prepare(`
          SELECT window_started_at_ms, failure_count FROM zalo_founder_step_up_failures
          WHERE rate_key = ?
        `).get(key) as { window_started_at_ms: number; failure_count: number } | undefined;
        if (current && Number(current.window_started_at_ms) === Number(reservation.window_started_at_ms)) {
          if (failed) {
            this.database.prepare(`
              UPDATE zalo_founder_step_up_failures
              SET failure_count = failure_count + 1 WHERE rate_key = ?
            `).run(key);
          }
        }
      }
      this.database.exec("COMMIT");
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Founder step-up attempt could not be completed");
    }
  }

  getStepUpFailureCount(key: string, nowMs: number, windowMs: number): number {
    if (!key || key.length > 256 || !Number.isSafeInteger(nowMs) ||
        !Number.isSafeInteger(windowMs) || windowMs < 1) {
      throw new Error("Invalid Founder step-up failure lookup");
    }
    const row = this.database.prepare(
      "SELECT window_started_at_ms, failure_count FROM zalo_founder_step_up_failures WHERE rate_key = ?",
    ).get(key) as { window_started_at_ms: number; failure_count: number } | undefined;
    if (!row) return 0;
    if (nowMs < Number(row.window_started_at_ms) ||
        nowMs - Number(row.window_started_at_ms) >= windowMs) {
      // Keep the current window row so already-reserved concurrent attempts
    // still record their failures after a successful request resets the count.
    this.database.prepare(
      "UPDATE zalo_founder_step_up_failures SET failure_count = 0 WHERE rate_key = ?",
    ).run(key);
      return 0;
    }
    return Number(row.failure_count);
  }

  recordStepUpFailure(key: string, nowMs: number, windowMs: number): number {
    if (!key || key.length > 256 || !Number.isSafeInteger(nowMs) ||
        nowMs <= 0 || !Number.isSafeInteger(windowMs) || windowMs < 1) {
      throw new Error("Invalid Founder step-up failure record");
    }
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const row = this.database.prepare(
        "SELECT window_started_at_ms, failure_count FROM zalo_founder_step_up_failures WHERE rate_key = ?",
      ).get(key) as { window_started_at_ms: number; failure_count: number } | undefined;
      const validWindow = Boolean(row && nowMs >= Number(row.window_started_at_ms) &&
        nowMs - Number(row.window_started_at_ms) < windowMs);
      const nextCount = validWindow ? Number(row!.failure_count) + 1 : 1;
      this.database.prepare(`
        INSERT INTO zalo_founder_step_up_failures (rate_key, window_started_at_ms, failure_count)
        VALUES (?, ?, ?)
        ON CONFLICT(rate_key) DO UPDATE SET
          window_started_at_ms = excluded.window_started_at_ms,
          failure_count = excluded.failure_count
      `).run(key, validWindow ? Number(row!.window_started_at_ms) : nowMs, nextCount);
      this.database.exec("COMMIT");
      return nextCount;
    } catch {
      this.database.exec("ROLLBACK");
      throw new Error("Founder step-up failure could not be persisted");
    }
  }

  clearStepUpFailures(key: string): void {
    if (!key || key.length > 256) throw new Error("Invalid Founder step-up failure key");
    // Preserve the window row: concurrent in-flight attempts still reference
    // its start time and must be able to record a failure after this reset.
    this.database.prepare(
      "UPDATE zalo_founder_step_up_failures SET failure_count = 0 WHERE rate_key = ?",
    ).run(key);
  }

  deleteSession(tokenDigest: string): void {
    this.database.prepare("DELETE FROM zalo_sessions WHERE token_digest = ?").run(tokenDigest);
  }

  prune(nowMs: number): void {
    this.database.prepare("DELETE FROM zalo_pending_authorizations WHERE expires_at_ms <= ?").run(nowMs);
    this.database.prepare("DELETE FROM zalo_sessions WHERE expires_at_ms <= ?").run(nowMs);
    this.database.prepare("DELETE FROM zalo_qr_pairings WHERE expires_at_ms <= ?").run(nowMs);
    this.database.prepare("DELETE FROM zalo_founder_step_up_nonces WHERE expires_at_ms <= ?").run(nowMs);
    this.database.prepare("DELETE FROM zalo_founder_step_up_failures WHERE window_started_at_ms <= ?").run(nowMs - 15 * 60 * 1000);
    this.database.prepare("DELETE FROM zalo_founder_step_up_reservations WHERE expires_at_ms <= ?").run(nowMs);
  }

  close(): void {
    this.database.close();
  }
}
