import { DatabaseSync } from "node:sqlite";
import type { RealityProofNonceStore } from "./RealityProofAttestationService.js";

/**
 * Durable, single-host nonce store backed by SQLite.
 *
 * Use a database file on persistent storage and keep this database shared by
 * all verifier workers on the host. For multi-host deployments use a shared
 * database with an equivalent atomic consume transaction instead.
 */
export class SqliteRealityProofNonceStore implements RealityProofNonceStore {
  private readonly database: DatabaseSync;

  constructor(databasePath: string) {
    if (!databasePath.trim() || databasePath === ":memory:") {
      throw new Error(
        "Reality Proof nonce store requires a persistent database path",
      );
    }
    this.database = new DatabaseSync(databasePath);
    this.database.exec("PRAGMA journal_mode = WAL");
    this.database.exec("PRAGMA busy_timeout = 5000");
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS reality_proof_challenges (
        nonce TEXT PRIMARY KEY,
        expires_at_ms INTEGER NOT NULL,
        consumed_at_ms INTEGER
      )
    `);
    this.database.exec(`
      CREATE INDEX IF NOT EXISTS idx_reality_proof_challenges_expiry
      ON reality_proof_challenges(expires_at_ms)
    `);
  }

  async issue(nonce: string, expiresAt: number): Promise<void> {
    if (!nonce || !Number.isSafeInteger(expiresAt)) {
      throw new Error("Reality Proof challenge record is invalid");
    }
    try {
      this.database
        .prepare(
          "INSERT INTO reality_proof_challenges (nonce, expires_at_ms) VALUES (?, ?)",
        )
        .run(nonce, expiresAt);
    } catch {
      // A primary-key collision or storage error must fail closed.
      throw new Error("Reality Proof challenge could not be persisted");
    }
  }

  async consume(nonce: string, nowMs: number): Promise<boolean> {
    if (!nonce || !Number.isSafeInteger(nowMs)) return false;
    // A single conditional UPDATE is atomic in SQLite. Exactly one concurrent
    // caller can transition an unexpired, unused challenge to consumed.
    const result = this.database
      .prepare(
        `
      UPDATE reality_proof_challenges
      SET consumed_at_ms = ?
      WHERE nonce = ?
        AND expires_at_ms > ?
        AND consumed_at_ms IS NULL
    `,
      )
      .run(nowMs, nonce, nowMs);
    return Number(result.changes) === 1;
  }

  async pruneExpired(nowMs = Date.now()): Promise<number> {
    const result = this.database
      .prepare("DELETE FROM reality_proof_challenges WHERE expires_at_ms <= ?")
      .run(nowMs);
    return Number(result.changes);
  }

  close(): void {
    this.database.close();
  }
}
