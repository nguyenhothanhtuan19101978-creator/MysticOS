import { describe, expect, it, vi } from "vitest";
import {
  consumeDeviceChallenge,
  DeviceNotApprovedError,
  issueDeviceChallenge,
  pruneExpiredDeviceChallenges,
  type ChallengeD1Database,
} from "./challengeStore";

const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const bodySha256Hex = "a".repeat(64);
const fixedNow = new Date("2026-11-18T04:00:00.000Z");

function makeDb(options: { approved?: boolean } = {}) {
  let consumed = false;
  let issued: { id: string; deviceId: string; method: string; path: string; bodyHash: string; nonceHash: string; expiresAt: string } | null = null;
  const statements: Array<{ sql: string; values: unknown[] }> = [];
  const db: ChallengeD1Database = {
    prepare(sql: string) {
      return {
        bind(...values: unknown[]) {
          statements.push({ sql, values });
          return {
            async run() {
              if (sql.includes("DELETE FROM challenges")) {
                return { meta: { changes: 2 } };
              }
              throw new Error("Unexpected run() in challenge test.");
            },
            async first<T>() {
              if (sql.includes("INSERT INTO challenges")) {
                if (options.approved === false) return null;
                issued = {
                  id: String(values[0]),
                  deviceId: String(values[1]),
                  method: String(values[2]),
                  path: String(values[3]),
                  bodyHash: String(values[4]),
                  nonceHash: String(values[5]),
                  expiresAt: String(values[6]),
                };
                return { id: values[0] } as T;
              }
              if (sql.includes("SELECT d.id")) {
                return (options.approved === false ? null : { id: deviceId }) as T | null;
              }
              if (sql.includes("UPDATE challenges")) {
                const matches = issued !== null &&
                  issued.id === values[1] &&
                  issued.deviceId === values[2] &&
                  issued.method === values[3] &&
                  issued.path === values[4] &&
                  issued.bodyHash === values[5] &&
                  issued.nonceHash === values[6] &&
                  issued.expiresAt > String(values[7]);
                if (consumed || !matches) return null;
                consumed = true;
                return { id: values[1] } as T;
              }
              throw new Error("Unexpected SQL in challenge test.");
            },
          };
        },
      };
    },
  };
  return { db, statements };
}

describe("device challenge store", () => {
  it("issues a 60-second challenge only through an approved active device", async () => {
    const { db, statements } = makeDb();
    const challenge = await issueDeviceChallenge(db, {
      deviceId,
      method: "post",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      now: fixedNow,
    });

    expect(challenge.challengeId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(challenge.nonceBase64Url).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(challenge.expiresAt).toBe("2026-11-18T04:01:00.000Z");
    expect(statements).toHaveLength(1);
    expect(statements[0].sql).toContain("d.status = 'approved'");
    expect(statements[0].sql).toContain("w.status = 'active'");
    expect(statements[0].sql).toContain("SELECT COUNT(*)");
    expect(statements[0].sql).toContain(") < 20");
    expect(statements[0].values).toHaveLength(11);
    expect(statements[0].values).not.toContain(challenge.nonceBase64Url);
  });

  it("prunes only through a bounded expiry query", async () => {
    const { db, statements } = makeDb();
    await expect(pruneExpiredDeviceChallenges(db, { now: fixedNow, limit: 25 })).resolves.toBe(2);
    expect(statements).toHaveLength(1);
    expect(statements[0].sql).toContain("DELETE FROM challenges");
    expect(statements[0].sql).toContain("expires_at <= ?");
    expect(statements[0].sql).toContain("ORDER BY expires_at ASC");
    expect(statements[0].sql).toContain("LIMIT ?");
    expect(statements[0].values).toEqual([fixedNow.toISOString(), 25]);
  });

  it("rejects a prune batch larger than the hard maximum", async () => {
    const { db, statements } = makeDb();
    await expect(pruneExpiredDeviceChallenges(db, { now: fixedNow, limit: 501 }))
      .rejects.toThrow("Challenge prune limit");
    expect(statements).toHaveLength(0);
  });

  it("does not issue a challenge to a pending or revoked device", async () => {
    const { db } = makeDb({ approved: false });
    await expect(issueDeviceChallenge(db, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      now: fixedNow,
    })).rejects.toBeInstanceOf(DeviceNotApprovedError);
  });

  it("consumes a matching challenge once and rejects replay", async () => {
    const { db, statements } = makeDb();
    const challenge = await issueDeviceChallenge(db, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      now: fixedNow,
    });
    const input = {
      challengeId: challenge.challengeId,
      deviceId,
      method: "post",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      nonceBase64Url: challenge.nonceBase64Url,
      now: new Date(fixedNow.getTime() + 1_000),
    };

    await expect(consumeDeviceChallenge(db, input)).resolves.toBe(true);
    await expect(consumeDeviceChallenge(db, input)).resolves.toBe(false);
    const update = statements.find(item => item.sql.includes("UPDATE challenges"));
    expect(update?.sql).toContain("consumed_at IS NULL");
    expect(update?.sql).toContain("expires_at > ?");
    expect(update?.sql).toContain("d.status = 'approved'");
    expect(update?.sql).toContain("w.status = 'active'");
  });

  it("rejects a challenge when any signed request binding differs", async () => {
    const { db } = makeDb();
    const challenge = await issueDeviceChallenge(db, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      now: fixedNow,
    });

    await expect(consumeDeviceChallenge(db, {
      challengeId: challenge.challengeId,
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/pull",
      bodySha256Hex,
      nonceBase64Url: challenge.nonceBase64Url,
      now: fixedNow,
    })).resolves.toBe(false);
  });

  it("rejects an expired challenge", async () => {
    const { db } = makeDb();
    const challenge = await issueDeviceChallenge(db, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      now: fixedNow,
    });

    await expect(consumeDeviceChallenge(db, {
      challengeId: challenge.challengeId,
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      nonceBase64Url: challenge.nonceBase64Url,
      now: new Date(fixedNow.getTime() + 60_000),
    })).resolves.toBe(false);
  });

  it("rejects a nonce that does not match the issued challenge", async () => {
    const { db } = makeDb();
    const challenge = await issueDeviceChallenge(db, {
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      now: fixedNow,
    });
    const wrongNonce = (challenge.nonceBase64Url.startsWith("A") ? "B" : "A") +
      challenge.nonceBase64Url.slice(1);

    await expect(consumeDeviceChallenge(db, {
      challengeId: challenge.challengeId,
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      nonceBase64Url: wrongNonce,
      now: fixedNow,
    })).resolves.toBe(false);
  });

  it("rejects malformed IDs and nonce without a database write", async () => {
    const { db, statements } = makeDb();
    await expect(consumeDeviceChallenge(db, {
      challengeId: "not-a-uuid",
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256Hex,
      nonceBase64Url: "invalid",
      now: fixedNow,
    })).resolves.toBe(false);
    expect(statements).toHaveLength(0);
  });
});
