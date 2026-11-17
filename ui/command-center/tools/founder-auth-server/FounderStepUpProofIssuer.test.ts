import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { FounderCredentialAuthenticator } from "./FounderCredentialAuthenticator.js";
import { hashFounderSecret } from "./FounderSecretVerifier.js";
import {
  FounderStepUpProofIssuer,
} from "./FounderStepUpProofIssuer.js";
import {
  FounderStepUpProofAdapter,
} from "../zalo-auth-server/FounderStepUpProofAdapter.js";
import type { FounderCredentialRecord } from "./FileFounderCredentialStore.js";
import { SqliteFounderIdentityRegistry } from "./SqliteFounderIdentityRegistry.js";

const SECRET = "correct horse battery staple";
const FOUNDER_ID = "FOUNDER-001";
const ZALO_DIGEST = "a".repeat(64);
const SIGNING_KEY = randomBytes(32);

async function createIssuer(options: {
  identity?: { id: string; type: string; verified: boolean; active: boolean } | null;
  now?: () => number;
  load?: () => Promise<FounderCredentialRecord | null>;
  resolve?: (id: string) => Promise<{
    id: string; type: string; verified: boolean; active: boolean;
  } | null>;
} = {}) {
  const verifier = await hashFounderSecret(SECRET);
  const record: FounderCredentialRecord = {
    schemaVersion: 1,
    founderId: FOUNDER_ID,
    verifier,
    deviceFingerprint: "DEVICE-001",
    createdAt: 1,
  };
  const load = vi.fn(options.load ?? (async () => record));
  const store = { load };
  const authenticator = new FounderCredentialAuthenticator({ store });
  const resolve = vi.fn(options.resolve ?? (async (id: string) => options.identity === undefined
    ? ({ id, type: "FOUNDER", verified: true, active: true })
    : options.identity));
  const issuer = new FounderStepUpProofIssuer({
    authenticator,
    credentials: store,
    identities: { resolve },
    signingKey: SIGNING_KEY,
    now: options.now,
  });
  return { issuer, record, load, resolve, verifier };
}

describe("FounderStepUpProofIssuer", () => {
  it("issues a fresh proof bound to the resolver-verified Founder and supplied Zalo session digest", async () => {
    const { issuer, resolve } = await createIssuer({
      now: () => 1_800_000_000_000,
    });
    const proof = await issuer.issueForZaloAccountLink(SECRET, "127.0.0.1", ZALO_DIGEST);

    expect(proof).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{43}$/);
    expect(proof).not.toContain(SECRET);
    expect(resolve).toHaveBeenCalledWith(FOUNDER_ID);

    const consumed = new Set<string>();
    const verifier = new FounderStepUpProofAdapter({
      signingKey: SIGNING_KEY,
      nonces: {
        consumeOnce: async nonce => {
          if (consumed.has(nonce)) return false;
          consumed.add(nonce);
          return true;
        },
      },
      identities: {
        resolve: async id => ({ id, type: "FOUNDER", verified: true, active: true }),
      },
      now: () => 1_800_000_000_000,
    });
    await expect(verifier.verify(proof!, ZALO_DIGEST)).resolves.toBe(FOUNDER_ID);
    await expect(verifier.verify(proof!, ZALO_DIGEST)).resolves.toBeNull();
  });

  it("uses the durable Founder identity registry and stops issuing after identity revocation", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mysticos-founder-issuer-registry-"));
    const registry = new SqliteFounderIdentityRegistry(join(directory, "identity-registry.sqlite"));
    try {
      const verifier = await hashFounderSecret(SECRET);
      const record: FounderCredentialRecord = {
        schemaVersion: 1,
        founderId: FOUNDER_ID,
        verifier,
        deviceFingerprint: "DEVICE-001",
        createdAt: 1,
      };
      registry.provisionFounder({
        identityId: FOUNDER_ID,
        operatorId: "test-operator",
        reason: "Integration test operator attestation",
        confirmation: `PROVISION FOUNDER ${FOUNDER_ID}`,
        now: 1_800_000_000_000,
      });
      const store = { load: async () => record };
      const authenticator = new FounderCredentialAuthenticator({ store });
      const issuer = new FounderStepUpProofIssuer({
        authenticator,
        credentials: store,
        identities: registry,
        signingKey: SIGNING_KEY,
        now: () => 1_800_000_000_000,
      });

      await expect(issuer.issueForZaloAccountLink(SECRET, "127.0.0.1", ZALO_DIGEST))
        .resolves.toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{43}$/);

      registry.revokeFounder({
        identityId: FOUNDER_ID,
        operatorId: "test-operator",
        reason: "Integration test revokes Founder identity",
        now: 1_800_000_001_000,
      });
      await expect(issuer.issueForZaloAccountLink(SECRET, "127.0.0.1", ZALO_DIGEST))
        .resolves.toBeNull();
    } finally {
      registry.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("does not issue a proof when fresh Founder secret verification fails", async () => {
    const { issuer, resolve } = await createIssuer();
    await expect(issuer.issueForZaloAccountLink(
      "incorrect horse battery staple", "127.0.0.1", ZALO_DIGEST,
    )).resolves.toBeNull();
    expect(resolve).not.toHaveBeenCalled();
  });

  it("rejects malformed Zalo session digests before credential authentication", async () => {
    const { issuer, load } = await createIssuer();
    await expect(issuer.issueForZaloAccountLink(SECRET, "127.0.0.1", "not-a-digest"))
      .resolves.toBeNull();
    expect(load).not.toHaveBeenCalled();
  });

  it.each([
    [{ id: "FOUNDER-002", type: "FOUNDER", verified: true, active: true }],
    [{ id: FOUNDER_ID, type: "AGENT", verified: true, active: true }],
    [{ id: FOUNDER_ID, type: "FOUNDER", verified: false, active: true }],
    [{ id: FOUNDER_ID, type: "FOUNDER", verified: true, active: false }],
    [null],
  ])("does not issue a proof without the exact active verified Founder identity", async identity => {
    const { issuer } = await createIssuer({ identity });
    await expect(issuer.issueForZaloAccountLink(SECRET, "127.0.0.1", ZALO_DIGEST))
      .resolves.toBeNull();
  });

  it("rejects a credential replacement after secret verification", async () => {
    const { record, verifier } = await createIssuer();
    const replacement: FounderCredentialRecord = {
      ...record,
      founderId: "FOUNDER-002",
      verifier: await hashFounderSecret("replacement credential secret"),
      deviceFingerprint: "DEVICE-002",
      createdAt: 2,
    };
    let reads = 0;
    const { issuer } = await createIssuer({
      load: async () => ++reads === 1 ? record : replacement,
    });
    await expect(issuer.issueForZaloAccountLink(SECRET, "127.0.0.1", ZALO_DIGEST))
      .resolves.toBeNull();
    expect(verifier).toBe(record.verifier);
  });

  it("rechecks the credential after the asynchronous identity lookup", async () => {
    const { record } = await createIssuer();
    const changed: FounderCredentialRecord = {
      ...record,
      founderId: "FOUNDER-002",
      deviceFingerprint: "DEVICE-002",
      createdAt: 2,
    };
    let reads = 0;
    const { issuer } = await createIssuer({
      load: async () => ++reads < 3 ? record : changed,
      resolve: async id => ({ id, type: "FOUNDER", verified: true, active: true }),
    });
    await expect(issuer.issueForZaloAccountLink(SECRET, "127.0.0.1", ZALO_DIGEST))
      .resolves.toBeNull();
  });

  it("fails closed when the identity registry or credential store is unavailable", async () => {
    const registryFailure = await createIssuer({
      resolve: async () => { throw new Error("identity registry unavailable"); },
    });
    await expect(registryFailure.issuer.issueForZaloAccountLink(
      SECRET, "127.0.0.1", ZALO_DIGEST,
    )).resolves.toBeNull();

    const storeFailure = await createIssuer({
      load: async () => { throw new Error("credential store unavailable"); },
    });
    await expect(storeFailure.issuer.issueForZaloAccountLink(
      SECRET, "127.0.0.1", ZALO_DIGEST,
    )).resolves.toBeNull();
  });

  it("rejects invalid clocks and enforces the signing-key length", async () => {
    const invalidClock = await createIssuer({ now: () => Number.NaN });
    await expect(invalidClock.issuer.issueForZaloAccountLink(
      SECRET, "127.0.0.1", ZALO_DIGEST,
    )).resolves.toBeNull();

    expect(() => new FounderStepUpProofIssuer({
      authenticator: { authenticateWithCredential: async () => null },
      credentials: { load: async () => null },
      identities: { resolve: async () => null },
      signingKey: randomBytes(31),
    })).toThrow(/at least 32 bytes/);
  });
});
