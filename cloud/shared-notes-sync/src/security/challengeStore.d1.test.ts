import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import {
  consumeDeviceChallenge,
  ChallengeRateLimitError,
  issueDeviceChallenge,
  pruneExpiredDeviceChallenges,
  type ChallengeD1Database,
} from "./challengeStore";

interface TestD1Statement {
  bind(...values: unknown[]): TestD1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface TestD1Database {
  prepare(query: string): TestD1Statement;
}

const db = (env as unknown as { DB: TestD1Database }).DB;
const challengeDb = db as unknown as ChallengeD1Database;
const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const workspaceId = "123e4567-e89b-42d3-a456-426614174010";
const bodySha256Hex = "a".repeat(64);
const fixedNow = new Date("2026-11-18T04:00:00.000Z");

async function seedApprovedDevice(): Promise<void> {
  await db.prepare("DELETE FROM challenges").run();
  await db.prepare("DELETE FROM devices").run();
  await db.prepare("DELETE FROM workspaces").run();

  await db.prepare(
    "INSERT INTO workspaces (id, schema_version, status, data_mode, created_at) VALUES (?, 1, 'active', 'synthetic-plaintext-v1', ?)",
  ).bind(workspaceId, fixedNow.toISOString()).run();

  await db.prepare(
    `INSERT INTO devices (
      id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
      signing_key_id, ecdh_key_id, created_at, approved_at
    ) VALUES (?, ?, 'approved', 'admin', '{}', '{}', 'signing-key-1', 'ecdh-key-1', ?, ?)`,
  ).bind(deviceId, workspaceId, fixedNow.toISOString(), fixedNow.toISOString()).run();
}

describe("challenge store against local Cloudflare D1 runtime", () => {
  beforeEach(async () => {
    await seedApprovedDevice();
  });

  it("applies the real migration and stores only the nonce hash", async () => {
    const challenge = await issueDeviceChallenge(challengeDb, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/challenge",
      bodySha256Hex,
      now: fixedNow,
    });

    const row = await db.prepare(
      "SELECT device_id, nonce_hash, expires_at FROM challenges WHERE id = ?",
    ).bind(challenge.challengeId).first<{
      device_id: string;
      nonce_hash: string;
      expires_at: string;
    }>();

    expect(row?.device_id).toBe(deviceId);
    expect(row?.nonce_hash).toHaveLength(64);
    expect(row?.nonce_hash).not.toBe(challenge.nonceBase64Url);
    expect(row?.expires_at).toBe("2026-11-18T04:01:00.000Z");
  });

  it("enforces the 20-per-minute issuance cap under concurrent D1 requests", async () => {
    const results = await Promise.allSettled(Array.from({ length: 25 }, () =>
      issueDeviceChallenge(challengeDb, {
        deviceId,
        method: "POST",
        pathAndQuery: "/v1/sync/challenge",
        bodySha256Hex,
        now: fixedNow,
      }),
    ));

    expect(results.filter(result => result.status === "fulfilled")).toHaveLength(20);
    const rejected = results.filter(result => result.status === "rejected");
    expect(rejected).toHaveLength(5);
    expect(rejected.every(result =>
      result.status === "rejected" && result.reason instanceof ChallengeRateLimitError,
    )).toBe(true);

    const row = await db.prepare("SELECT COUNT(*) AS count FROM challenges")
      .first<{ count: number }>();
    expect(Number(row?.count)).toBe(20);
  });

  it("allows exactly one successful consume when two D1 requests race", async () => {
    const challenge = await issueDeviceChallenge(challengeDb, {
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
      consumeDeviceChallenge(challengeDb, input),
      consumeDeviceChallenge(challengeDb, input),
    ]);

    expect(results.filter(Boolean)).toHaveLength(1);
    const row = await db.prepare("SELECT consumed_at FROM challenges WHERE id = ?")
      .bind(challenge.challengeId).first<{ consumed_at: string | null }>();
    expect(row?.consumed_at).toBe("2026-11-18T04:00:01.000Z");
  });

  it("rejects challenge consumption after the device has been revoked", async () => {
    const challenge = await issueDeviceChallenge(challengeDb, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      now: fixedNow,
    });

    await db.prepare("UPDATE devices SET status = 'revoked', revoked_at = ? WHERE id = ?")
      .bind(new Date(fixedNow.getTime() + 500).toISOString(), deviceId).run();

    await expect(consumeDeviceChallenge(challengeDb, {
      challengeId: challenge.challengeId,
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      nonceBase64Url: challenge.nonceBase64Url,
      now: new Date(fixedNow.getTime() + 1_000),
    })).resolves.toBe(false);
  });

  it("does not consume a challenge when the request body binding differs", async () => {
    const challenge = await issueDeviceChallenge(challengeDb, {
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
      bodySha256Hex: "b".repeat(64),
      nonceBase64Url: challenge.nonceBase64Url,
      now: new Date(fixedNow.getTime() + 1_000),
    };

    await expect(consumeDeviceChallenge(challengeDb, input)).resolves.toBe(false);
    await expect(consumeDeviceChallenge(challengeDb, {
      ...input,
      bodySha256Hex,
    })).resolves.toBe(true);
  });

  it("prunes expired rows in a bounded batch and preserves unexpired rows", async () => {
    const expiredAt = new Date(fixedNow.getTime() - 1).toISOString();
    const liveUntil = new Date(fixedNow.getTime() + 60_000).toISOString();
    await db.prepare(
      `INSERT INTO challenges (
        id, device_id, method, path_and_query, body_sha256_hex,
        nonce_hash, expires_at, consumed_at, created_at
      ) VALUES (?, ?, 'POST', '/v1/sync/push', ?, ?, ?, NULL, ?)`,
    ).bind(
      "123e4567-e89b-42d3-a456-426614174101", deviceId, bodySha256Hex,
      "1".repeat(64), expiredAt, expiredAt,
    ).run();
    await db.prepare(
      `INSERT INTO challenges (
        id, device_id, method, path_and_query, body_sha256_hex,
        nonce_hash, expires_at, consumed_at, created_at
      ) VALUES (?, ?, 'POST', '/v1/sync/push', ?, ?, ?, ?, ?)`,
    ).bind(
      "123e4567-e89b-42d3-a456-426614174102", deviceId, bodySha256Hex,
      "2".repeat(64), expiredAt, fixedNow.toISOString(), expiredAt,
    ).run();
    await db.prepare(
      `INSERT INTO challenges (
        id, device_id, method, path_and_query, body_sha256_hex,
        nonce_hash, expires_at, consumed_at, created_at
      ) VALUES (?, ?, 'POST', '/v1/sync/push', ?, ?, ?, NULL, ?)`,
    ).bind(
      "123e4567-e89b-42d3-a456-426614174103", deviceId, bodySha256Hex,
      "3".repeat(64), liveUntil, fixedNow.toISOString(),
    ).run();

    await expect(pruneExpiredDeviceChallenges(challengeDb, { now: fixedNow, limit: 2 })).resolves.toBe(2);
    const remaining = await db.prepare(
      "SELECT COUNT(*) AS count FROM challenges",
    ).first<{ count: number }>();
    expect(Number(remaining?.count)).toBe(1);
    const liveRow = await db.prepare(
      "SELECT id FROM challenges WHERE id = ?",
    ).bind("123e4567-e89b-42d3-a456-426614174103").first<{ id: string }>();
    expect(liveRow?.id).toBe("123e4567-e89b-42d3-a456-426614174103");
    const expiredRows = await db.prepare(
      "SELECT COUNT(*) AS count FROM challenges WHERE expires_at <= ?",
    ).bind(fixedNow.toISOString()).first<{ count: number }>();
    expect(Number(expiredRows?.count)).toBe(0);
  });

  it("rejects expired challenges", async () => {
    const challenge = await issueDeviceChallenge(challengeDb, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      now: fixedNow,
    });

    await expect(consumeDeviceChallenge(challengeDb, {
      challengeId: challenge.challengeId,
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      nonceBase64Url: challenge.nonceBase64Url,
      now: new Date(fixedNow.getTime() + 60_000),
    })).resolves.toBe(false);
  });
});
