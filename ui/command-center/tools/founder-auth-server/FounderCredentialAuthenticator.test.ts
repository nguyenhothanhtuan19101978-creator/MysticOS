import { describe, expect, it, vi } from "vitest";
import { hashFounderSecret } from "./FounderSecretVerifier.js";
import { FounderCredentialAuthenticator } from "./FounderCredentialAuthenticator.js";
import { FounderAuthenticationRateLimiter } from "./FounderAuthenticationRateLimiter.js";

describe("FounderCredentialAuthenticator", () => {
  it("accepts the provisioned secret without creating a session", async () => {
    const verifier = await hashFounderSecret("correct horse battery staple");
    const store = {
      load: vi.fn().mockResolvedValue({
        schemaVersion: 1 as const,
        founderId: "FOUNDER-001",
        verifier,
        deviceFingerprint: "DEVICE-001",
        createdAt: Date.now(),
      }),
    };
    const authenticator = new FounderCredentialAuthenticator({ store });

    await expect(
      authenticator.authenticate("correct horse battery staple", "127.0.0.1"),
    ).resolves.toBe(true);
    expect(store.load).toHaveBeenCalledOnce();
    expect(authenticator).not.toHaveProperty("createSession");
    expect(authenticator).not.toHaveProperty("issueRecoveryCapability");
  });

  it("rejects an incorrect secret and counts the failed attempt", async () => {
    const verifier = await hashFounderSecret("correct horse battery staple");
    const authenticator = new FounderCredentialAuthenticator({
      store: {
        load: vi.fn().mockResolvedValue({
          schemaVersion: 1 as const,
          founderId: "FOUNDER-001",
          verifier,
          deviceFingerprint: "DEVICE-001",
          createdAt: Date.now(),
        }),
      },
      rateLimiter: new FounderAuthenticationRateLimiter({ maxAttempts: 1 }),
    });

    await expect(
      authenticator.authenticate("incorrect horse battery staple", "127.0.0.1"),
    ).resolves.toBe(false);
    await expect(
      authenticator.authenticate("correct horse battery staple", "127.0.0.1"),
    ).resolves.toBe(false);
  });

  it("reserves rate-limit capacity before concurrent scrypt verification", async () => {
    const verifier = await hashFounderSecret("correct horse battery staple");
    const load = vi.fn().mockResolvedValue({
      schemaVersion: 1 as const,
      founderId: "FOUNDER-001",
      verifier,
      deviceFingerprint: "DEVICE-001",
      createdAt: Date.now(),
    });
    const authenticator = new FounderCredentialAuthenticator({
      store: { load },
      rateLimiter: new FounderAuthenticationRateLimiter({ maxAttempts: 2 }),
    });

    const results = await Promise.all(
      Array.from({ length: 8 }, () =>
        authenticator.authenticate("incorrect horse battery staple", "127.0.0.1"),
      ),
    );
    expect(results.filter(Boolean)).toHaveLength(0);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("returns a defensive snapshot of the exact credential whose verifier matched", async () => {
    const verifier = await hashFounderSecret("correct horse battery staple");
    const record = {
      schemaVersion: 1 as const,
      founderId: "FOUNDER-001",
      verifier,
      deviceFingerprint: "DEVICE-001",
      createdAt: 123,
    };
    const authenticator = new FounderCredentialAuthenticator({
      store: { load: vi.fn().mockResolvedValue(record) },
    });

    const snapshot = await authenticator.authenticateWithCredential(
      "correct horse battery staple",
      "127.0.0.1",
    );
    expect(snapshot).toEqual(record);
    expect(snapshot).not.toBe(record);
  });

  it("fails closed when no Founder credential exists", async () => {
    const authenticator = new FounderCredentialAuthenticator({
      store: { load: vi.fn().mockResolvedValue(null) },
    });
    await expect(
      authenticator.authenticate("correct horse battery staple", "127.0.0.1"),
    ).resolves.toBe(false);
  });

  it("rejects invalid source keys before reading the credential store", async () => {
    const load = vi.fn();
    const authenticator = new FounderCredentialAuthenticator({
      store: { load },
    });
    await expect(
      authenticator.authenticate("correct horse battery staple", " bad"),
    ).rejects.toThrow();
    expect(load).not.toHaveBeenCalled();
  });
});
