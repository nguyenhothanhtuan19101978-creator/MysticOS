import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { hashFounderSecret } from "./FounderSecretVerifier.js";
import { FounderCredentialAuthenticator } from "./FounderCredentialAuthenticator.js";
import { FounderAuthenticationSessionService } from "./FounderAuthenticationSessionService.js";
import { SqliteFounderIdentityRegistry } from "./SqliteFounderIdentityRegistry.js";
import { SqliteFounderAuthenticationSessionStore } from "./SqliteFounderAuthenticationSessionStore.js";
import type { FounderAuthenticationSessionStore } from "./FounderAuthenticationSessionService.js";
import type { FounderStepUpIdentityResolver } from "../auth-contracts/FounderStepUpProof.js";

const SECRET = "correct horse battery staple";

async function createService(options: {
  now?: () => number;
  maximumIdleMs?: number;
  maximumLifetimeMs?: number;
  maximumSessions?: number;
  identities?: Pick<FounderStepUpIdentityResolver, "resolve">;
  sessionStore?: FounderAuthenticationSessionStore;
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
  const mockIdentities = {
    resolve: vi.fn().mockResolvedValue({
      id: "FOUNDER-001", type: "FOUNDER", verified: true, active: true,
    }),
  };
  const service = new FounderAuthenticationSessionService({
    authenticator,
    store,
    ...options,
    identities: options.identities ?? mockIdentities,
    sessionStore: options.sessionStore,
  });
  return { service, store, identities: mockIdentities };
}

describe("FounderAuthenticationSessionService", () => {
  it("issues a random opaque session only after successful credential verification", async () => {
    const { service } = await createService();
    await expect(service.login("incorrect horse battery staple", "127.0.0.1"))
      .resolves.toBeNull();
    const token = await service.login(SECRET, "127.0.0.1");
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(await service.resolve(token!)).toMatchObject({ founderId: "FOUNDER-001" });
  });

  it("issues a linked-login session only for the exact active Founder identity and current credential", async () => {
    const { service, identities, store } = await createService();
    await expect(service.loginWithLinkedIdentity("FOUNDER-OTHER")).resolves.toBeNull();
    expect(service.activeSessionCount).toBe(0);

    const token = await service.loginWithLinkedIdentity("FOUNDER-001");
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    await expect(service.resolve(token!)).resolves.toMatchObject({ founderId: "FOUNDER-001" });

    identities.resolve.mockResolvedValue({
      id: "FOUNDER-001", type: "FOUNDER", verified: true, active: false,
    });
    await expect(service.loginWithLinkedIdentity("FOUNDER-001")).resolves.toBeNull();

    identities.resolve.mockResolvedValue({
      id: "FOUNDER-001", type: "FOUNDER", verified: true, active: true,
    });
    store.load.mockResolvedValue(null as never);
    await expect(service.loginWithLinkedIdentity("FOUNDER-001")).resolves.toBeNull();
  });

  it("resolves and revokes a Founder session across independent service instances", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-founder-shared-session-"));
    const path = join(directory, "sessions.sqlite");
    const firstStore = new SqliteFounderAuthenticationSessionStore(path);
    const secondStore = new SqliteFounderAuthenticationSessionStore(path);
    try {
      const first = await createService({ sessionStore: firstStore });
      const secondAuthenticator = new FounderCredentialAuthenticator({ store: first.store });
      const second = new FounderAuthenticationSessionService({
        authenticator: secondAuthenticator,
        store: first.store,
        identities: first.identities,
        sessionStore: secondStore,
      });
      const token = await first.service.login(SECRET, "127.0.0.1");
      expect(token).toMatch(/^[a-f0-9]{64}$/);
      await expect(second.resolve(token!)).resolves.toMatchObject({ founderId: "FOUNDER-001" });
      expect(second.revoke(token!)).toBe(true);
      await expect(first.service.resolve(token!)).resolves.toBeNull();
      expect(first.service.activeSessionCount).toBe(0);
    } finally {
      firstStore.close();
      secondStore.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("uses the real SQLite registry for login and rejects the session after revocation", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-founder-session-"));
    const registry = new SqliteFounderIdentityRegistry(join(directory, "identity.sqlite"));
    try {
      registry.provisionFounder({
        identityId: "FOUNDER-001",
        operatorId: "test-operator",
        reason: "approved test identity",
        confirmation: "PROVISION FOUNDER FOUNDER-001",
        now: 100,
      });
      const { service } = await createService({ identities: registry });
      const token = await service.login(SECRET, "127.0.0.1");
      expect(token).toMatch(/^[a-f0-9]{64}$/);
      expect(await service.resolve(token!)).toMatchObject({ founderId: "FOUNDER-001" });
      expect(registry.revokeFounder({
        identityId: "FOUNDER-001",
        operatorId: "test-operator",
        reason: "test revocation event",
        now: 101,
      })).toBe(true);
      await expect(service.resolve(token!)).resolves.toBeNull();
      expect(service.activeSessionCount).toBe(0);
    } finally {
      registry.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("refuses login when the authoritative registry has no active verified Founder", async () => {
    const { service, identities } = await createService();
    identities.resolve.mockResolvedValue(null);
    await expect(service.login(SECRET, "127.0.0.1")).resolves.toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("fails closed when the identity registry is unavailable during login", async () => {
    const { service, identities } = await createService();
    identities.resolve.mockRejectedValue(new Error("registry unavailable"));
    await expect(service.login(SECRET, "127.0.0.1")).resolves.toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("stores only a token digest and exposes no authorization capabilities", async () => {
    const { service } = await createService();
    const token = await service.login(SECRET, "127.0.0.1");
    const resolved = await service.resolve(token!);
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
    }).mockResolvedValueOnce(null as never);
    await expect(service.login(SECRET, "127.0.0.1")).resolves.toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("does not issue a session when the credential is replaced after verification", async () => {
    const { service, store } = await createService();
    const originalVerifier = await hashFounderSecret(SECRET);
    const replacementVerifier = await hashFounderSecret("replacement credential secret");
    store.load
      .mockResolvedValueOnce({
        schemaVersion: 1,
        founderId: "FOUNDER-001",
        verifier: originalVerifier,
        deviceFingerprint: "DEVICE-001",
        createdAt: 1,
      })
      .mockResolvedValueOnce({
        schemaVersion: 1,
        founderId: "FOUNDER-002",
        verifier: replacementVerifier,
        deviceFingerprint: "DEVICE-002",
        createdAt: 2,
      });
    await expect(service.login(SECRET, "127.0.0.1")).resolves.toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("immediately invalidates every session when the Founder identity is revoked", async () => {
    const { service, identities } = await createService();
    const token = await service.login(SECRET, "127.0.0.1");
    const secondToken = await service.login(SECRET, "127.0.0.1");
    expect(service.activeSessionCount).toBe(2);
    identities.resolve.mockResolvedValue({
      id: "FOUNDER-001", type: "FOUNDER", verified: true, active: false,
    });
    await expect(service.resolve(token!)).resolves.toBeNull();
    await expect(service.resolve(secondToken!)).resolves.toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("invalidates sessions when the registry becomes unavailable", async () => {
    const { service, identities } = await createService();
    const token = await service.login(SECRET, "127.0.0.1");
    identities.resolve.mockRejectedValue(new Error("registry unavailable"));
    await expect(service.resolve(token!)).resolves.toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("invalidates an issued session when the stored Founder credential is replaced", async () => {
    const { service, store } = await createService();
    const token = await service.login(SECRET, "127.0.0.1");
    const secondToken = await service.login(SECRET, "127.0.0.1");
    expect(token).not.toBeNull();
    expect(secondToken).not.toBeNull();
    expect(service.activeSessionCount).toBe(2);

    const replacementVerifier = await hashFounderSecret("replacement credential secret");
    store.load.mockResolvedValue({
      schemaVersion: 1,
      founderId: "FOUNDER-002",
      verifier: replacementVerifier,
      deviceFingerprint: "DEVICE-002",
      createdAt: 2,
    });

    await expect(service.resolve(token!)).resolves.toBeNull();
    expect(await service.resolve(secondToken!)).toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("invalidates an issued session when the credential disappears", async () => {
    const { service, store } = await createService();
    const token = await service.login(SECRET, "127.0.0.1");
    store.load.mockResolvedValue(null as never);
    await expect(service.resolve(token!)).resolves.toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("fails closed and revokes the session when credential storage cannot be read", async () => {
    const { service, store } = await createService();
    const token = await service.login(SECRET, "127.0.0.1");
    const secondToken = await service.login(SECRET, "127.0.0.1");
    store.load.mockRejectedValue(new Error("credential store unavailable"));
    await expect(service.resolve(token!)).resolves.toBeNull();
    expect(await service.resolve(secondToken!)).toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("does not return a session if logout revokes it during credential revalidation", async () => {
    const { service, store } = await createService();
    const token = await service.login(SECRET, "127.0.0.1");
    let releaseRead!: (value: {
      schemaVersion: 1;
      founderId: string;
      verifier: string;
      deviceFingerprint: string;
      createdAt: number;
    }) => void;
    store.load.mockImplementationOnce(() => new Promise((resolve) => {
      releaseRead = resolve;
    }) as never);

    const resolving = service.resolve(token!);
    expect(service.revoke(token!)).toBe(true);
    releaseRead({
      schemaVersion: 1,
      founderId: "FOUNDER-001",
      verifier: await hashFounderSecret(SECRET),
      deviceFingerprint: "DEVICE-001",
      createdAt: 1,
    });
    await expect(resolving).resolves.toBeNull();
    expect(await service.resolve(token!)).toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("expires an idle session", async () => {
    let now = 1000;
    const { service } = await createService({ now: () => now, maximumIdleMs: 100 });
    const token = await service.login(SECRET, "127.0.0.1");
    now += 101;
    expect(await service.resolve(token!)).toBeNull();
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
    expect(await service.resolve(token!)).not.toBeNull();
    now += 111;
    expect(await service.resolve(token!)).toBeNull();
  });

  it("revokes a session and rejects malformed tokens", async () => {
    const { service } = await createService();
    const token = await service.login(SECRET, "127.0.0.1");
    expect(await service.resolve("not-a-token")).toBeNull();
    expect(service.revoke(token!)).toBe(true);
    expect(await service.resolve(token!)).toBeNull();
    expect(service.revoke(token!)).toBe(false);
  });

  it("issues distinct tokens and never revives a revoked token", async () => {
    const { service } = await createService();
    const first = await service.login(SECRET, "127.0.0.1");
    const second = await service.login(SECRET, "127.0.0.1");
    expect(first).not.toBe(second);
    expect(service.revoke(first!)).toBe(true);
    expect(await service.resolve(first!)).toBeNull();
    expect(await service.resolve(second!)).not.toBeNull();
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

  it("expires an idle session exactly at the configured boundary", async () => {
    let now = 1000;
    const { service } = await createService({ now: () => now, maximumIdleMs: 100 });
    const token = await service.login(SECRET, "127.0.0.1");
    now += 100;
    expect(await service.resolve(token!)).toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("expires an active session exactly at its absolute lifetime boundary", async () => {
    let now = 1000;
    const { service } = await createService({
      now: () => now,
      maximumIdleMs: 150,
      maximumLifetimeMs: 200,
    });
    const token = await service.login(SECRET, "127.0.0.1");
    now += 100;
    expect(await service.resolve(token!)).not.toBeNull();
    now += 100;
    expect(await service.resolve(token!)).toBeNull();
    expect(service.activeSessionCount).toBe(0);
  });

  it("fails closed when the session clock is invalid and resumes when it recovers", async () => {
    let now = 1000;
    const { service } = await createService({ now: () => now });
    const token = await service.login(SECRET, "127.0.0.1");
    now = Number.NaN;
    expect(await service.resolve(token!)).toBeNull();
    expect(service.activeSessionCount).toBe(1);
    now = 1001;
    expect(await service.resolve(token!)).not.toBeNull();

    const invalidClock = await createService({ now: () => Number.POSITIVE_INFINITY });
    await expect(invalidClock.service.login(SECRET, "127.0.0.1")).resolves.toBeNull();
    expect(invalidClock.service.activeSessionCount).toBe(0);
  });

  it("keeps concurrent login issuance within the active-session capacity", async () => {
    const { service } = await createService({ maximumSessions: 2 });
    const tokens = await Promise.all(
      Array.from({ length: 4 }, () => service.login(SECRET, "127.0.0.1")),
    );
    expect(tokens.filter((token) => token !== null)).toHaveLength(2);
    expect(service.activeSessionCount).toBe(2);
  });

  it("rejects invalid session limit configuration", async () => {
    const verifier = await hashFounderSecret(SECRET);
    const store = { load: vi.fn().mockResolvedValue({
      schemaVersion: 1 as const, founderId: "FOUNDER-001", verifier,
      deviceFingerprint: "DEVICE-001", createdAt: 1,
    }) };
    const authenticator = new FounderCredentialAuthenticator({ store });
    const identities = { resolve: vi.fn().mockResolvedValue({
      id: "FOUNDER-001", type: "FOUNDER", verified: true, active: true,
    }) };
    expect(() => new FounderAuthenticationSessionService({
      authenticator, store, identities, maximumIdleMs: 500, maximumLifetimeMs: 100,
    })).toThrow();
  });
});
