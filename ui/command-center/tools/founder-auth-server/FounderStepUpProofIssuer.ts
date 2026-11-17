import { createHmac, randomBytes } from "node:crypto";
import type { FounderCredentialAuthenticator } from "./FounderCredentialAuthenticator.js";
import type {
  FileFounderCredentialStore,
  FounderCredentialRecord,
} from "./FileFounderCredentialStore.js";
import {
  FOUNDER_STEP_UP_AUDIENCE,
  FOUNDER_STEP_UP_ISSUER,
  FOUNDER_STEP_UP_MAX_LIFETIME_MS,
  FOUNDER_STEP_UP_PURPOSE,
  type FounderStepUpAssertion,
  type FounderStepUpIdentityResolver,
} from "../auth-contracts/FounderStepUpProof.js";

export interface FounderStepUpProofIssuerOptions {
  readonly authenticator: Pick<FounderCredentialAuthenticator, "authenticateWithCredential">;
  readonly credentials: Pick<FileFounderCredentialStore, "load">;
  readonly identities: FounderStepUpIdentityResolver;
  readonly signingKey: Uint8Array;
  readonly now?: () => number;
}

/**
 * Issues a purpose-bound proof only after a fresh Founder secret verification.
 *
 * This is a server-only primitive. Callers must first validate the Zalo session
 * in their own trusted server process and pass its SHA-256 cookie-token digest.
 * Never expose the returned assertion or signing key to browser code.
 */
export class FounderStepUpProofIssuer {
  private readonly authenticator: Pick<FounderCredentialAuthenticator, "authenticateWithCredential">;
  private readonly credentials: Pick<FileFounderCredentialStore, "load">;
  private readonly identities: FounderStepUpIdentityResolver;
  private readonly signingKey: Buffer;
  private readonly now: () => number;

  constructor(options: FounderStepUpProofIssuerOptions) {
    if (
      Object.prototype.toString.call(options.signingKey) !== "[object Uint8Array]" ||
      options.signingKey.byteLength < 32
    ) {
      throw new Error("Founder step-up signing key must contain at least 32 bytes");
    }
    this.authenticator = options.authenticator;
    this.credentials = options.credentials;
    this.identities = options.identities;
    this.signingKey = Buffer.from(options.signingKey);
    this.now = options.now ?? Date.now;
  }

  /**
   * Returns a signed assertion or null. Identity ID and purpose are deliberately
   * not caller parameters: both are fixed by the verified credential and policy.
   */
  async issueForZaloAccountLink(
    secret: string,
    trustedSourceKey: string,
    zaloSessionDigest: string,
  ): Promise<string | null> {
    try {
      if (
        typeof secret !== "string" ||
        Buffer.byteLength(secret, "utf8") < 12 ||
        Buffer.byteLength(secret, "utf8") > 1024 ||
        typeof zaloSessionDigest !== "string" ||
        !/^[a-f0-9]{64}$/.test(zaloSessionDigest)
      ) return null;

      const authenticated = await this.authenticator.authenticateWithCredential(
        secret,
        trustedSourceKey,
      );
      if (!authenticated || !this.isValidCredential(authenticated)) return null;

      // A second read binds the proof to the same provisioned credential
      // snapshot that was actually verified, rejecting mid-auth replacement.
      const current = await this.credentials.load();
      if (!current || !this.sameCredential(authenticated, current)) return null;

      // The credential's founderId is only a lookup key. It is not itself proof
      // of an active, verified FOUNDER identity.
      const identity = await this.identities.resolve(authenticated.founderId);
      if (
        !identity ||
        identity.id !== authenticated.founderId ||
        identity.type !== "FOUNDER" ||
        identity.verified !== true ||
        identity.active !== true
      ) return null;

      // Re-read after the registry lookup so a credential change while that
      // asynchronous lookup was in flight cannot be bound to the assertion.
      const finalCredential = await this.credentials.load();
      if (!finalCredential || !this.sameCredential(authenticated, finalCredential)) return null;

      const issuedAt = this.readClock();
      if (issuedAt === null) return null;
      const expiresAt = issuedAt + FOUNDER_STEP_UP_MAX_LIFETIME_MS;
      if (!Number.isSafeInteger(expiresAt) || expiresAt <= issuedAt) return null;

      const assertion: FounderStepUpAssertion = {
        issuer: FOUNDER_STEP_UP_ISSUER,
        audience: FOUNDER_STEP_UP_AUDIENCE,
        purpose: FOUNDER_STEP_UP_PURPOSE,
        identityId: identity.id,
        identityType: "FOUNDER",
        identityVerified: true,
        zaloSessionDigest,
        issuedAt,
        expiresAt,
        nonce: randomBytes(32).toString("hex"),
      };
      const encodedPayload = Buffer.from(JSON.stringify(assertion), "utf8").toString("base64url");
      const signature = createHmac("sha256", this.signingKey)
        .update(encodedPayload, "ascii")
        .digest("base64url");
      return `${encodedPayload}.${signature}`;
    } catch {
      return null;
    }
  }

  private isValidCredential(value: FounderCredentialRecord): boolean {
    return value.schemaVersion === 1 &&
      typeof value.founderId === "string" &&
      value.founderId.length > 0 &&
      value.founderId.length <= 128 &&
      value.founderId.trim() === value.founderId &&
      typeof value.verifier === "string" &&
      typeof value.deviceFingerprint === "string" &&
      value.deviceFingerprint.length > 0 &&
      Number.isSafeInteger(value.createdAt) &&
      value.createdAt > 0;
  }

  private sameCredential(left: FounderCredentialRecord, right: FounderCredentialRecord): boolean {
    return right.schemaVersion === left.schemaVersion &&
      right.founderId === left.founderId &&
      right.verifier === left.verifier &&
      right.deviceFingerprint === left.deviceFingerprint &&
      right.createdAt === left.createdAt;
  }

  private readClock(): number | null {
    try {
      const value = this.now();
      return Number.isSafeInteger(value) && value >= 0 ? value : null;
    } catch {
      return null;
    }
  }
}
