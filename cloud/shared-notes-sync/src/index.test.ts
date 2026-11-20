import { describe, expect, it, vi } from "vitest";
import worker, { type Env } from "./index";

const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const requestBody = {
  schemaVersion: 1,
  deviceId,
  method: "POST",
  pathAndQuery: "/v1/sync/push?batch=1",
  bodySha256: "a".repeat(64),
};

function makeEnv(options: {
  dbFails?: boolean;
  pilotMode?: string;
  challengeEnabled?: boolean;
  pushEnabled?: boolean;
  pullEnabled?: boolean;
  challengeInsert?: "success" | "limited" | "unapproved";
} = {}): Env {
  const statement = {
    values: [] as unknown[],
    bind: vi.fn((...values: unknown[]) => {
      statement.values = values;
      return statement;
    }),
    first: vi.fn(async () => {
      if (options.dbFails) throw new Error("synthetic database failure");
      if (statementSql.includes("INSERT INTO challenges")) {
        return options.challengeInsert === "limited" || options.challengeInsert === "unapproved"
          ? null
          : { id: deviceId };
      }
      if (statementSql.includes("SELECT d.id")) {
        return options.challengeInsert === "unapproved" ? null : { id: deviceId };
      }
      return { ok: 1 };
    }),
  };
  let statementSql = "";
  return {
    DB: {
      prepare: vi.fn((sql: string) => {
        statementSql = sql;
        return statement;
      }),
    },
    PILOT_MODE: options.pilotMode ?? "synthetic",
    CHALLENGE_ENDPOINT_ENABLED: options.challengeEnabled ? "true" : undefined,
    PUSH_ENDPOINT_ENABLED: options.pushEnabled ? "true" : undefined,
    PULL_ENDPOINT_ENABLED: options.pullEnabled ? "true" : undefined,
  };
}

function challengeRequest(body: unknown = requestBody): Request {
  return new Request("https://hub.test/v1/devices/challenge", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("Shared Notes Sync Hub scaffold", () => {
  it("reports health without enabling sync routes", async () => {
    const response = await worker.fetch(new Request("https://hub.test/v1/health"), makeEnv());
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      schemaVersion: 1,
      service: "mysticos-shared-notes-sync",
      status: "ok",
      mode: "synthetic-pilot",
      syncEnabled: false,
    });
  });

  it("fails closed when the database health check fails", async () => {
    const response = await worker.fetch(new Request("https://hub.test/v1/health"), makeEnv({ dbFails: true }));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({ status: "degraded", syncEnabled: false });
  });

  it("keeps every sync endpoint disabled", async () => {
    for (const [method, path] of [
      ["POST", "/v1/sync/push"],
      ["GET", "/v1/sync/pull"],
      ["POST", "/v1/devices/challenge"],
      ["POST", "/v1/devices/pair"],
    ] as const) {
      const response = await worker.fetch(new Request(`https://hub.test${path}`, { method }), makeEnv());
      expect(response.status).toBe(503);
      await expect(response.json()).resolves.toMatchObject({
        error: { code: "HUB_ENDPOINT_NOT_ENABLED", retryable: false },
      });
    }
  });

  it("does not enable the challenge route outside synthetic pilot mode", async () => {
    const response = await worker.fetch(challengeRequest(), makeEnv({
      challengeEnabled: true,
      pilotMode: "production",
    }));
    expect(response.status).toBe(503);
  });

  it("rejects challenge bodies larger than 4 KiB", async () => {
    const body = JSON.stringify({ ...requestBody, extra: "x".repeat(5_000) });
    const response = await worker.fetch(new Request("https://hub.test/v1/devices/challenge", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }), makeEnv({ challengeEnabled: true }));
    expect(response.status).toBe(413);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "REQUEST_TOO_LARGE" },
    });
  });

  it("rejects unknown fields and unsupported target paths", async () => {
    const unknownField = await worker.fetch(challengeRequest({ ...requestBody, extra: true }), makeEnv({
      challengeEnabled: true,
    }));
    expect(unknownField.status).toBe(400);

    const unsupportedTarget = await worker.fetch(challengeRequest({
      ...requestBody,
      pathAndQuery: "/v1/devices/pair",
    }), makeEnv({ challengeEnabled: true }));
    expect(unsupportedTarget.status).toBe(400);
  });

  it("issues a challenge bound to the approved device and exact intended request", async () => {
    const response = await worker.fetch(challengeRequest(), makeEnv({ challengeEnabled: true }));
    expect(response.status).toBe(200);
    const body = await response.json() as Record<string, unknown>;
    expect(body.schemaVersion).toBe(1);
    expect(body.challengeId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    expect(body.nonce).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(body.expiresAt).toEqual(expect.any(String));
  });

  it("returns a distinct 429 response when the device challenge cap is reached", async () => {
    const response = await worker.fetch(challengeRequest(), makeEnv({
      challengeEnabled: true,
      challengeInsert: "limited",
    }));
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("60");
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "CHALLENGE_RATE_LIMITED", retryable: true },
    });
  });

  it("does not disclose a challenge for a non-approved device", async () => {
    const response = await worker.fetch(challengeRequest(), makeEnv({
      challengeEnabled: true,
      challengeInsert: "unapproved",
    }));
    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "DEVICE_NOT_APPROVED" },
    });
  });

  it("keeps every disabled API route fail-closed without touching D1", async () => {
    const prepare = vi.fn(() => ({
      bind: vi.fn().mockReturnThis(),
      first: vi.fn(async () => ({ ok: 1 })),
    }));
    const env: Env = {
      DB: { prepare } as unknown as Env["DB"],
      PILOT_MODE: "synthetic",
    };
    const requests = [
      new Request("https://hub.test/v1/devices/challenge", { method: "POST" }),
      new Request("https://hub.test/v1/devices/pair", { method: "POST" }),
      new Request("https://hub.test/v1/sync/push", { method: "POST" }),
      new Request("https://hub.test/v1/sync/pull", { method: "GET" }),
    ];

    for (const request of requests) {
      const response = await worker.fetch(request, env);
      expect(response.status).toBe(503);
      await expect(response.json()).resolves.toMatchObject({
        error: { code: "HUB_ENDPOINT_NOT_ENABLED", retryable: false },
      });
    }
    expect(prepare).not.toHaveBeenCalled();
  });

  it("answers preflight without granting an origin, credentials, methods or headers", async () => {
    const prepare = vi.fn();
    const response = await worker.fetch(new Request("https://hub.test/v1/devices/challenge", {
      method: "OPTIONS",
      headers: {
        origin: "https://untrusted.example",
        "access-control-request-method": "POST",
        "access-control-request-headers": "content-type, authorization",
      },
    }), {
      DB: { prepare } as unknown as Env["DB"],
      PILOT_MODE: "synthetic",
    });

    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-origin")).toBeNull();
    expect(response.headers.get("access-control-allow-credentials")).toBeNull();
    expect(response.headers.get("access-control-allow-methods")).toBeNull();
    expect(response.headers.get("access-control-allow-headers")).toBeNull();
    expect(prepare).not.toHaveBeenCalled();
  });

  it("does not enable cross-origin access before the client origin is reviewed", async () => {
    const response = await worker.fetch(new Request("https://hub.test/v1/health", {
      method: "OPTIONS",
      headers: { origin: "https://untrusted.example" },
    }), makeEnv());
    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-origin")).toBeNull();
  });


  it("keeps Push and Pull disabled unless each endpoint has its own explicit synthetic opt-in", async () => {
    const pushDisabled = await worker.fetch(new Request("https://hub.test/v1/sync/push", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    }), makeEnv({ pushEnabled: false, pullEnabled: true }));
    expect(pushDisabled.status).toBe(503);

    const pullDisabled = await worker.fetch(new Request("https://hub.test/v1/sync/pull", {
      method: "GET",
    }), makeEnv({ pushEnabled: true, pullEnabled: false }));
    expect(pullDisabled.status).toBe(503);
  });

  it("routes explicitly enabled synthetic Push/Pull through the protected authentication guard", async () => {
    const push = await worker.fetch(new Request("https://hub.test/v1/sync/push", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    }), makeEnv({ pushEnabled: true, challengeEnabled: true }));
    expect(push.status).toBe(401);
    await expect(push.json()).resolves.toMatchObject({
      error: { code: "DEVICE_AUTH_REQUIRED" },
    });

    const pull = await worker.fetch(new Request("https://hub.test/v1/sync/pull", {
      method: "GET",
    }), makeEnv({ pullEnabled: true, challengeEnabled: true }));
    expect(pull.status).toBe(401);
    await expect(pull.json()).resolves.toMatchObject({
      error: { code: "DEVICE_AUTH_REQUIRED" },
    });
  });


  it("requires challenge issuance to be explicitly enabled before Push or Pull can open", async () => {
    const push = await worker.fetch(new Request("https://hub.test/v1/sync/push", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    }), makeEnv({ pushEnabled: true, challengeEnabled: false }));
    const pull = await worker.fetch(new Request("https://hub.test/v1/sync/pull", {
      method: "GET",
    }), makeEnv({ pullEnabled: true, challengeEnabled: false }));
    expect(push.status).toBe(503);
    expect(pull.status).toBe(503);
  });

  it("does not enable Push/Pull outside synthetic mode even when endpoint flags are set", async () => {
    const push = await worker.fetch(new Request("https://hub.test/v1/sync/push", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    }), makeEnv({ pushEnabled: true, challengeEnabled: true, pilotMode: "production" }));
    const pull = await worker.fetch(new Request("https://hub.test/v1/sync/pull", {
      method: "GET",
    }), makeEnv({ pullEnabled: true, challengeEnabled: true, pilotMode: "production" }));
    expect(push.status).toBe(503);
    expect(pull.status).toBe(503);
  });

  it("returns a stable 404 outside the versioned API", async () => {
    const response = await worker.fetch(new Request("https://hub.test/unknown"), makeEnv());
    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "RESOURCE_NOT_FOUND" },
    });
  });
});
