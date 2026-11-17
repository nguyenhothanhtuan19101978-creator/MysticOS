import { createHmac, randomBytes } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import {
  FounderStepUpProofAdapter,
  FOUNDER_STEP_UP_AUDIENCE,
  FOUNDER_STEP_UP_ISSUER,
  FOUNDER_STEP_UP_PURPOSE,
  type FounderStepUpAssertion,
} from "./FounderStepUpProofAdapter.js";

const KEY = randomBytes(32);
const ZALO_DIGEST = "a".repeat(64);
const IDENTITY_ID = "FOUNDER-001";

function signedProof(overrides: Partial<FounderStepUpAssertion> = {}): string {
  const now = 1_800_000_000_000;
  const payload: FounderStepUpAssertion = {
    issuer: FOUNDER_STEP_UP_ISSUER,
    audience: FOUNDER_STEP_UP_AUDIENCE,
    purpose: FOUNDER_STEP_UP_PURPOSE,
    identityId: IDENTITY_ID,
    identityType: "FOUNDER",
    identityVerified: true,
    zaloSessionDigest: ZALO_DIGEST,
    issuedAt: now,
    expiresAt: now + 60_000,
    nonce: randomBytes(32).toString("hex"),
    ...overrides,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", KEY).update(encoded, "ascii").digest("base64url");
  return encoded + "." + signature;
}

function createAdapter(options: {
  now?: () => number;
  identity?: { id: string; type: string; verified: boolean; active: boolean } | null;
  consumeOnce?: (nonce: string, expiresAt: number, now: number) => Promise<boolean>;
} = {}) {
  const now = options.now ?? (() => 1_800_000_000_000);
  const consumeOnce = vi.fn(options.consumeOnce ?? (async () => true));
  const resolve = vi.fn(async () => options.identity === undefined ? ({
    id: IDENTITY_ID, type: "FOUNDER", verified: true, active: true,
  }) : options.identity);
  const adapter = new FounderStepUpProofAdapter({
    signingKey: KEY,
    now,
    nonces: { consumeOnce },
    identities: { resolve },
  });
  return { adapter, consumeOnce, resolve };
}

describe("FounderStepUpProofAdapter", () => {
  it("accepts a signed, fresh, purpose-bound proof for the matching Zalo session", async () => {
    const { adapter, consumeOnce } = createAdapter();
    await expect(adapter.verify(signedProof(), ZALO_DIGEST)).resolves.toBe(IDENTITY_ID);
    expect(consumeOnce).toHaveBeenCalledTimes(1);
  });

  it("rejects a proof bound to a different Zalo session", async () => {
    const { adapter, consumeOnce } = createAdapter();
    await expect(adapter.verify(signedProof(), "b".repeat(64))).resolves.toBeNull();
    expect(consumeOnce).not.toHaveBeenCalled();
  });

  it("rejects a proof with the wrong issuer or audience", async () => {
    const { adapter, consumeOnce } = createAdapter();
    await expect(adapter.verify(signedProof({
      issuer: "untrusted-issuer" as typeof FOUNDER_STEP_UP_ISSUER,
    }), ZALO_DIGEST)).resolves.toBeNull();
    await expect(adapter.verify(signedProof({
      audience: "other-service" as typeof FOUNDER_STEP_UP_AUDIENCE,
    }), ZALO_DIGEST)).resolves.toBeNull();
    expect(consumeOnce).not.toHaveBeenCalled();
  });

  it("rejects a proof with the wrong purpose", async () => {
    const { adapter, consumeOnce } = createAdapter();
    await expect(adapter.verify(signedProof({
      purpose: "GENERAL_LOGIN" as typeof FOUNDER_STEP_UP_PURPOSE,
    }), ZALO_DIGEST)).resolves.toBeNull();
    expect(consumeOnce).not.toHaveBeenCalled();
  });

  it("rejects expired and overlong proofs", async () => {
    const { adapter, consumeOnce } = createAdapter();
    await expect(adapter.verify(signedProof({ expiresAt: 1_800_000_000_000 }), ZALO_DIGEST))
      .resolves.toBeNull();
    await expect(adapter.verify(signedProof({
      expiresAt: 1_800_000_000_000 + 5 * 60 * 1000 + 1,
    }), ZALO_DIGEST)).resolves.toBeNull();
    expect(consumeOnce).not.toHaveBeenCalled();
  });

  it("rejects a proof issued too far in the future", async () => {
    const { adapter } = createAdapter();
    await expect(adapter.verify(signedProof({
      issuedAt: 1_800_000_000_000 + 60_001,
      expiresAt: 1_800_000_000_000 + 120_001,
    }), ZALO_DIGEST)).resolves.toBeNull();
  });

  it("rejects tampered signatures and malformed payloads", async () => {
    const { adapter, consumeOnce } = createAdapter();
    const proof = signedProof();
    const [payload, signature] = proof.split(".");
    const changed = (signature[0] === "A" ? "B" : "A") + signature.slice(1);
    await expect(adapter.verify(payload + "." + changed, ZALO_DIGEST)).resolves.toBeNull();
    await expect(adapter.verify("not-a-proof", ZALO_DIGEST)).resolves.toBeNull();
    expect(consumeOnce).not.toHaveBeenCalled();
  });

  it("rejects replayed proofs after the nonce store reports prior consumption", async () => {
    const { adapter, consumeOnce } = createAdapter({
      consumeOnce: async () => false,
    });
    await expect(adapter.verify(signedProof(), ZALO_DIGEST)).resolves.toBeNull();
    expect(consumeOnce).toHaveBeenCalledTimes(1);
  });

  it("consumes the nonce before identity lookup and fails closed if lookup is unavailable", async () => {
    const { adapter, consumeOnce, resolve } = createAdapter({ identity: null });
    await expect(adapter.verify(signedProof(), ZALO_DIGEST)).resolves.toBeNull();
    expect(consumeOnce).toHaveBeenCalledTimes(1);
    expect(resolve).toHaveBeenCalledTimes(1);
  });

  it.each([
    [{ id: "FOUNDER-002", type: "FOUNDER", verified: true, active: true }],
    [{ id: IDENTITY_ID, type: "AGENT", verified: true, active: true }],
    [{ id: IDENTITY_ID, type: "FOUNDER", verified: false, active: true }],
    [{ id: IDENTITY_ID, type: "FOUNDER", verified: true, active: false }],
  ])("rejects identity that is not the exact active verified Founder", async (identity) => {
    const { adapter } = createAdapter({ identity });
    await expect(adapter.verify(signedProof(), ZALO_DIGEST)).resolves.toBeNull();
  });

  it("rejects a nonce that cannot be consumed and fails closed on unexpected errors", async () => {
    const unavailable = createAdapter({
      consumeOnce: async () => { throw new Error("nonce store unavailable"); },
    });
    await expect(unavailable.adapter.verify(signedProof(), ZALO_DIGEST)).resolves.toBeNull();

    const invalidClock = createAdapter({ now: () => Number.NaN });
    await expect(invalidClock.adapter.verify(signedProof(), ZALO_DIGEST)).resolves.toBeNull();
  });

  it("requires a dedicated signing key of at least 32 bytes", () => {
    expect(() => new FounderStepUpProofAdapter({
      signingKey: randomBytes(31),
      nonces: { consumeOnce: async () => true },
      identities: { resolve: async () => null },
    })).toThrow();
  });
});
