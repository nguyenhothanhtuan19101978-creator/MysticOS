import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  consumeDeviceChallenge,
  ChallengeRateLimitError,
  issueDeviceChallenge,
  type ChallengeD1Database,
  type ChallengeD1Statement,
} from "./challengeStore";

const migrationPath = fileURLToPath(new URL("../../migrations/0001_initial_schema.sql", import.meta.url));
const migrationSql = readFileSync(migrationPath, "utf8");
const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const workspaceId = "123e4567-e89b-42d3-a456-426614174010";
const bodySha256Hex = "a".repeat(64);
const fixedNow = new Date("2026-11-18T04:00:00.000Z");

function createSqliteD1(): { db: DatabaseSync; adapter: ChallengeD1Database } {
  const db = new DatabaseSync(":memory:");
  db.exec(migrationSql);
  db.prepare(
    "INSERT INTO workspaces (id, schema_version, status, data_mode, created_at) VALUES (?, 1, 'active', 'synthetic-plaintext-v1', ?)",
  ).run(workspaceId, fixedNow.toISOString());
  db.prepare(
    `INSERT INTO devices (
      id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
      signing_key_id, ecdh_key_id, created_at, approved_at
    ) VALUES (?, ?, 'approved', 'admin', '{}', '{}', 'signing-key-1', 'ecdh-key-1', ?, ?)`,
  ).run(deviceId, workspaceId, fixedNow.toISOString(), fixedNow.toISOString());

  const adapter: ChallengeD1Database = {
    prepare(query: string): ChallengeD1Statement {
      const statement = db.prepare(query);
      let values: unknown[] = [];
      return {
        bind(...nextValues: unknown[]) {
          values = nextValues;
          return this;
        },
        async first<T>() {
          return (statement.get(...values) as T | undefined) ?? null;
        },
      };
    },
  };
  return { db, adapter };
}

const databases: DatabaseSync[] = [];
afterEach(() => {
  for (const db of databases.splice(0)) db.close();
});

function setup() {
  const result = createSqliteD1();
  databases.push(result.db);
  return result;
}

describe("challenge store SQLite integration", () => {
  it("applies the real migration and issues a challenge only for an approved device", async () => {
    const { adapter, db } = setup();
    const challenge = await issueDeviceChallenge(adapter, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/challenge",
      bodySha256Hex,
      now: fixedNow,
    });

    const row = db.prepare("SELECT device_id, nonce_hash, expires_at FROM challenges WHERE id = ?")
      .get(challenge.challengeId) as { device_id: string; nonce_hash: string; expires_at: string };
    expect(row.device_id).toBe(deviceId);
    expect(row.nonce_hash).not.toBe(challenge.nonceBase64Url);
    expect(row.expires_at).toBe("2026-11-18T04:01:00.000Z");
  });

  it("enforces the per-device rolling issuance cap in SQLite", async () => {
    const { adapter, db } = setup();
    const issued = await Promise.all(Array.from({ length: 20 }, () =>
      issueDeviceChallenge(adapter, {
        deviceId,
        method: "POST",
        pathAndQuery: "/v1/sync/challenge",
        bodySha256Hex,
        now: fixedNow,
      }),
    ));

    expect(issued).toHaveLength(20);
    await expect(issueDeviceChallenge(adapter, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/challenge",
      bodySha256Hex,
      now: fixedNow,
    })).rejects.toBeInstanceOf(ChallengeRateLimitError);

    const count = db.prepare("SELECT COUNT(*) AS count FROM challenges").get() as { count: number };
    expect(count.count).toBe(20);
  });

  it("allows only one successful consume when the same challenge is raced", async () => {
    const { adapter, db } = setup();
    const challenge = await issueDeviceChallenge(adapter, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      now: fixedNow,
    });
    const input = {
      challengeId: challenge.challengeId,
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      nonceBase64Url: challenge.nonceBase64Url,
      now: new Date(fixedNow.getTime() + 1_000),
    };

    const results = await Promise.all([
      consumeDeviceChallenge(adapter, input),
      consumeDeviceChallenge(adapter, input),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);

    const row = db.prepare("SELECT consumed_at FROM challenges WHERE id = ?")
      .get(challenge.challengeId) as { consumed_at: string | null };
    expect(row.consumed_at).toBe("2026-11-18T04:00:01.000Z");
  });

  it("rejects consumption after device revocation", async () => {
    const { adapter, db } = setup();
    const challenge = await issueDeviceChallenge(adapter, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      now: fixedNow,
    });
    db.prepare("UPDATE devices SET status = 'revoked', revoked_at = ? WHERE id = ?")
      .run(new Date(fixedNow.getTime() + 500).toISOString(), deviceId);

    await expect(consumeDeviceChallenge(adapter, {
      challengeId: challenge.challengeId,
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      nonceBase64Url: challenge.nonceBase64Url,
      now: new Date(fixedNow.getTime() + 1_000),
    })).resolves.toBe(false);
  });
});
