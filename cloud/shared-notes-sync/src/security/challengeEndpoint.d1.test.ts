import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../index";

interface TestD1Statement {
  bind(...values: unknown[]): TestD1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}
interface TestD1Database {
  prepare(query: string): TestD1Statement;
}

const db = (env as unknown as { DB: TestD1Database }).DB;
const workerEnv = {
  DB: db,
  PILOT_MODE: "synthetic",
  CHALLENGE_ENDPOINT_ENABLED: "true",
};
const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const workspaceId = "123e4567-e89b-42d3-a456-426614174010";
const fixedNow = new Date("2026-11-18T04:00:00.000Z");
const intendedBodyHash = "a".repeat(64);

function request(body: unknown): Request {
  return new Request("https://hub.test/v1/devices/challenge", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function payload(overrides: Record<string, unknown> = {}) {
  return {
    schemaVersion: 1,
    deviceId,
    method: "POST",
    pathAndQuery: "/v1/sync/push",
    bodySha256: intendedBodyHash,
    ...overrides,
  };
}

async function seedDevice(status: "approved" | "pending" = "approved"): Promise<void> {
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
    ) VALUES (?, ?, ?, 'admin', '{}', '{}', 'signing-key-1', 'ecdh-key-1', ?, ?)`,
  ).bind(
    deviceId,
    workspaceId,
    status,
    fixedNow.toISOString(),
    status === "approved" ? fixedNow.toISOString() : null,
  ).run();
}

describe("challenge HTTP endpoint against local Cloudflare D1 runtime", () => {
  beforeEach(async () => {
    await seedDevice();
  });

  it("returns a one-time challenge and persists only its nonce hash", async () => {
    const response = await worker.fetch(request(payload()), workerEnv);
    expect(response.status).toBe(200);
    const body = await response.json() as {
      schemaVersion: number;
      challengeId: string;
      nonce: string;
      expiresAt: string;
    };
    expect(body.schemaVersion).toBe(1);
    expect(body.challengeId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(body.nonce).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(body.expiresAt).toMatch(/^\d{4}-\d\d-\d\dT/);

    const row = await db.prepare(
      "SELECT device_id, method, path_and_query, body_sha256_hex, nonce_hash FROM challenges WHERE id = ?",
    ).bind(body.challengeId).first<{
      device_id: string;
      method: string;
      path_and_query: string;
      body_sha256_hex: string;
      nonce_hash: string;
    }>();
    expect(row).toMatchObject({
      device_id: deviceId,
      method: "POST",
      path_and_query: "/v1/sync/push",
      body_sha256_hex: intendedBodyHash,
    });
    expect(row?.nonce_hash).toHaveLength(64);
    expect(row?.nonce_hash).not.toBe(body.nonce);
  });

  it("maps the atomic per-device issuance cap to HTTP 429", async () => {
    const responses = await Promise.all(Array.from({ length: 25 }, () =>
      worker.fetch(request(payload()), workerEnv),
    ));
    expect(responses.filter(response => response.status === 200)).toHaveLength(20);
    expect(responses.filter(response => response.status === 429)).toHaveLength(5);
    expect(responses.filter(response => response.headers.get("retry-after") === "60")).toHaveLength(5);
  });

  it("rejects a pending device without creating a challenge", async () => {
    await seedDevice("pending");
    const response = await worker.fetch(request(payload()), workerEnv);
    expect(response.status).toBe(403);
    const count = await db.prepare("SELECT COUNT(*) AS count FROM challenges")
      .first<{ count: number }>();
    expect(Number(count?.count)).toBe(0);
  });

  it("rejects targets outside the explicitly allowed Push/Pull routes", async () => {
    const response = await worker.fetch(request(payload({
      pathAndQuery: "/v1/devices/pair",
    })), workerEnv);
    expect(response.status).toBe(400);
    const count = await db.prepare("SELECT COUNT(*) AS count FROM challenges")
      .first<{ count: number }>();
    expect(Number(count?.count)).toBe(0);
  });
});
