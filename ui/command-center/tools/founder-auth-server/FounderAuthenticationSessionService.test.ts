import { describe, expect, it, vi } from "vitest";
import { hashFounderSecret } from "./FounderSecretVerifier.js";
import { FounderCredentialAuthenticator } from "./FounderCredentialAuthenticator.js";
import { FounderAuthenticationRateLimiter } from "./FounderAuthenticationRateLimiter.js";
import { FounderAuthenticationSessionService } from "./FounderAuthenticationSessionService.js";

const SECRET = "correct horse battery staple";

async function createService(options: {
  now?: () => number;
  maximumIdleMs?: number;
  maximumLifetimeMs?: number;
  maximumSessions?: number;
} = {}) {
  const verifier = await hashFounderSecret(SECRET);
  const record = {
    schemaVersion: 1 as const,
    founderId: "FOUNDER-001",
    verifier,
    deviceFingerprint: "DEVICE-001",
    createdAt: 1,
  };
  const store = { load: vi.fn().mockResolvedValue(record) };
  const authenticator = new FounderCredentialAuthenticator({ store });
  const service = new FounderAuthenticationSessionService({
    authenticator,
    store,
    ...options,
  });
  return { service, store };
}

describe("FounderAuthenticationSessionService", () => {
  it("issues a random opaque session only after successful credential verification", async () => {
    const { service } = await createService();
    await expect(service.login("incorrect horse battery staple", "127.0.0.1"))
      .resolves.toBeNull();
    const token = await service.login(SECRET, "127.0.0.1");
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(service.resolve(token!)).toMatchObject({ founderId: "FOUNDER-001" });
  });

  it("stores only a token digest and exposes no authorization capabilities", async () => {
    const { service } = await createService();
    const token = await service.login(SECRET, "127.0.0.1");
    const resolved = service.resolve(token!);
    expect(JSON.stringify(service)).not.toContain(token);
    expect(resolved).not.toHaveProperty("capabilities");
    expect(resolved).not.toHaveProperty("authorization");
  });

  it("does not issue a session when the credential disappears after authentication", async () => {
    const { service, store } = await createService();
    store.load.mockResolvedValueOnce({
      schemaVersion: 1,
      founderId: "FOUNDER-001",
      verifier: (await hashFounderSecret(SECRET)),
      deviceFingerprint: "DEVICE-001",
      createdAt: 1,
    }).mockResolvedValueOnce(null);
    await expect(service.login(SECRET, "127.0.0.1")).resolves.toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("expires an idle session", async () => {
    let now = 1000;
    const { service } = await createService({ now: () => now, maximumIdleMs: 100 });
    const token = await service.login(SECRET, "127.0.0.1");
    now += 101;
    expect(service.resolve(token!)).toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("enforces an absolute session lifetime despite activity", async () => {
    let now = 1000;
    const { service } = await createService({
      now: () => now,
      maximumIdleMs: 100,
      maximumLifetimeMs: 200,
    });
    const token = await service.login(SECRET, "127.0.0.1");
    now += 90;
    expect(service.resolve(token!)).not.toBeNull();
    now += 111;
    expect(service.resolve(token!)).toBeNull();
  });

  it("revokes a session and rejects malformed tokens", async () => {
    const { service } = await createService();
    const token = await service.login(SECRET, "127.0.0.1");
    expect(service.resolve("not-a-token")).toBeNull();
    expect(service.revoke(token!)).toBe(true);
    expect(service.resolve(token!)).toBeNull();
  });

  it("bounds the number of active sessions and prunes expired entries", async () => {
    let now = 1000;
    const { service } = await createService({
      now: () => now,
      maximumIdleMs: 100,
      maximumSessions: 1,
    });
    const first = await service.login(SECRET, "127.0.0.1");
    expect(first).not.toBeNull();
    await expect(service.login(SECRET, "127.0.0.1")).resolves.toBeNull();
    now += 101;
    const second = await service.login(SECRET, "127.0.0.1");
    expect(second).not.toBeNull();
    expect(service.activeSessionCount).toBe(1);
  });

  it("rejects invalid session limit configuration", async () => {
    const verifier = await hashFounderSecret(SECRET);
    const store = { load: vi.fn().mockResolvedValue({
      schemaVersion: 1 as const, founderId: "FOUNDER-001", verifier,
      deviceFingerprint: "DEVICE-001", createdAt: 1,
    }) };
    const authenticator = new FounderCredentialAuthenticator({ store });
    expect(() => new FounderAuthenticationSessionService({
      authenticator, store, maximumIdleMs: 500, maximumLifetimeMs: 100,
    })).toThrow();
  });
});
