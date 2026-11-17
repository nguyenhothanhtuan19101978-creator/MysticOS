import { createHmac, timingSafeEqual } from "node:crypto";

import {
  FOUNDER_STEP_UP_AUDIENCE,
  FOUNDER_STEP_UP_ISSUER,
  FOUNDER_STEP_UP_MAX_CLOCK_SKEW_MS,
  FOUNDER_STEP_UP_MAX_LIFETIME_MS,
  FOUNDER_STEP_UP_PURPOSE,
  type FounderStepUpAssertion,
  type FounderStepUpIdentityResolver,
} from "../auth-contracts/FounderStepUpProof.js";

export {
  FOUNDER_STEP_UP_AUDIENCE,
  FOUNDER_STEP_UP_ISSUER,
  FOUNDER_STEP_UP_PURPOSE,
} from "../auth-contracts/FounderStepUpProof.js";
export type { FounderStepUpAssertion } from "../auth-contracts/FounderStepUpProof.js";

export interface FounderStepUpNonceStore {
  /** Atomically records a nonce if it has never been consumed and is not expired. */
  consumeOnce(nonce: string, expiresAt: number, now: number): Promise<boolean>;
}

export interface FounderStepUpProofAdapterOptions {
  readonly signingKey: Uint8Array;
  readonly nonces: FounderStepUpNonceStore;
  readonly identities: FounderStepUpIdentityResolver;
  readonly now?: () => number;
}

/**
 * Fail-closed verifier for server-to-server, purpose-bound Founder proofs.
 *
 * The issuer must sign the base64url JSON payload with HMAC-SHA256 using the
 * same dedicated key. The key must never be exposed to browser code. This
 * verifier deliberately does not issue proofs or establish a Zalo link.
 */
export class FounderStepUpProofAdapter {
  private readonly signingKey: Buffer;
  private readonly nonces: FounderStepUpNonceStore;
  private readonly identities: FounderStepUpIdentityResolver;
  private readonly now: () => number;

  constructor(options: FounderStepUpProofAdapterOptions) {
    // Vitest runs in jsdom, where Node Buffer/Uint8Array can originate
    // from a different realm. Use the intrinsic typed-array tag rather than
    // instanceof so valid Node buffers remain accepted across realms.
    if (Object.prototype.toString.call(options.signingKey) !== "[object Uint8Array]" ||
        options.signingKey.byteLength < 32) {
      throw new Error("Founder step-up signing key must contain at least 32 bytes");
    }
    this.signingKey = Buffer.from(options.signingKey);
    this.nonces = options.nonces;
    this.identities = options.identities;
    this.now = options.now ?? Date.now;
  }

  async verify(proof: string, expectedZaloSessionDigest: string): Promise<string | null> {
    try {
      if (typeof proof !== "string" || proof.length > 4096 ||
          typeof expectedZaloSessionDigest !== "string" ||
          !/^[a-f0-9]{64}$/.test(expectedZaloSessionDigest)) return null;

      const parts = proof.split(".");
      if (parts.length !== 2 ||
          !/^[A-Za-z0-9_-]+$/.test(parts[0]) ||
          !/^[A-Za-z0-9_-]{43}$/.test(parts[1])) return null;

      const payloadBytes = Buffer.from(parts[0], "base64url");
      if (payloadBytes.byteLength === 0 || payloadBytes.toString("base64url") !== parts[0]) return null;
      const suppliedSignature = Buffer.from(parts[1], "base64url");
      const expectedSignature = createHmac("sha256", this.signingKey)
        .update(parts[0], "ascii").digest();
      if (suppliedSignature.byteLength !== expectedSignature.byteLength ||
          !timingSafeEqual(suppliedSignature, expectedSignature)) return null;

      const value: unknown = JSON.parse(payloadBytes.toString("utf8"));
      if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
      const assertion = value as Record<string, unknown>;
      const expectedKeys = [
        "audience", "expiresAt", "identityId", "identityType", "identityVerified",
        "issuedAt", "issuer", "nonce", "purpose", "zaloSessionDigest",
      ];
      if (Object.keys(assertion).sort().join("|") !== expectedKeys.join("|") ||
          assertion.issuer !== FOUNDER_STEP_UP_ISSUER ||
          assertion.audience !== FOUNDER_STEP_UP_AUDIENCE ||
          assertion.purpose !== FOUNDER_STEP_UP_PURPOSE ||
          assertion.identityType !== "FOUNDER" ||
          assertion.identityVerified !== true ||
          typeof assertion.identityId !== "string" ||
          assertion.identityId.length === 0 || assertion.identityId.length > 128 ||
          assertion.identityId.trim() !== assertion.identityId ||
          assertion.zaloSessionDigest !== expectedZaloSessionDigest ||
          typeof assertion.issuedAt !== "number" || !Number.isSafeInteger(assertion.issuedAt) ||
          typeof assertion.expiresAt !== "number" || !Number.isSafeInteger(assertion.expiresAt) ||
          typeof assertion.nonce !== "string" || !/^[a-f0-9]{64}$/.test(assertion.nonce)) return null;

      const now = this.now();
      if (!Number.isSafeInteger(now) || now < 0 ||
          assertion.issuedAt > now + FOUNDER_STEP_UP_MAX_CLOCK_SKEW_MS ||
          assertion.expiresAt <= now ||
          assertion.expiresAt <= assertion.issuedAt ||
          assertion.expiresAt - assertion.issuedAt > FOUNDER_STEP_UP_MAX_LIFETIME_MS) return null;

      // Consume before identity lookup: even a temporarily unavailable registry
      // cannot make the same signed proof replayable.
      if (!await this.nonces.consumeOnce(assertion.nonce, assertion.expiresAt, now)) return null;

      const identity = await this.identities.resolve(assertion.identityId);
      if (!identity || identity.id !== assertion.identityId ||
          identity.type !== "FOUNDER" || identity.verified !== true ||
          identity.active !== true) return null;

      return identity.id;
    } catch {
      return null;
    }
  }
}
