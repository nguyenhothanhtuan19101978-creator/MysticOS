import { describe, expect, it, vi } from "vitest";
import worker, { type Env } from "./index";

function makeEnv(options: { dbFails?: boolean; pilotMode?: string } = {}): Env {
  const statement = {
    bind: vi.fn(() => statement),
    first: vi.fn(async () => {
      if (options.dbFails) throw new Error("synthetic database failure");
      return { ok: 1 };
    }),
  };
  return {
    DB: { prepare: vi.fn(() => statement) },
    PILOT_MODE: options.pilotMode ?? "synthetic",
  };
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

  it("does not enable cross-origin access before the client origin is reviewed", async () => {
    const response = await worker.fetch(new Request("https://hub.test/v1/health", {
      method: "OPTIONS",
      headers: { origin: "https://untrusted.example" },
    }), makeEnv());
    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("returns a stable 404 outside the versioned API", async () => {
    const response = await worker.fetch(new Request("https://hub.test/unknown"), makeEnv());
    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "RESOURCE_NOT_FOUND" },
    });
  });
});
