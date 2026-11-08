import {
  FileFounderCredentialStore,
} from "./FileFounderCredentialStore.js";
import {
  hashFounderSecret,
  verifyFounderSecret,
} from "./FounderSecretVerifier.js";
import {
  FounderAuthenticationRateLimiter,
} from "./FounderAuthenticationRateLimiter.js";

export interface FounderCredentialAuthenticatorOptions {
  store: Pick<FileFounderCredentialStore, "load">;
  rateLimiter?: FounderAuthenticationRateLimiter;
}

/**
 * Verifies the single provisioned Founder credential.
 *
 * This component does not create sessions, cookies, identity contexts, or
 * recovery capabilities. sourceKey must come from trusted server transport
 * metadata, never from request JSON or caller-controlled identity fields.
 */
export class FounderCredentialAuthenticator {
  private readonly store: Pick<FileFounderCredentialStore, "load">;
  private readonly rateLimiter: FounderAuthenticationRateLimiter;
  private dummyVerifierPromise: Promise<string> | undefined;

  constructor(options: FounderCredentialAuthenticatorOptions) {
    this.store = options.store;
    this.rateLimiter =
      options.rateLimiter ?? new FounderAuthenticationRateLimiter();
  }

  async authenticate(secret: string, sourceKey: string): Promise<boolean> {
    return (await this.authenticateWithCredential(secret, sourceKey)) !== null;
  }

  /**
   * Returns the exact credential snapshot whose verifier matched the secret.
   * Callers issuing sessions must compare this snapshot with a fresh store read
   * before binding the authenticated identity to a new session.
   */
  async authenticateWithCredential(
    secret: string,
    sourceKey: string,
  ): Promise<Awaited<ReturnType<FileFounderCredentialStore["load"]>>> {
    const rateLimit = this.rateLimiter.consumeAttempt(sourceKey);
    if (!rateLimit.allowed) return null;

    const credential = await this.store.load();
    if (!credential) {
      // Perform equivalent scrypt work when no Founder is provisioned so an
      // empty store does not become an immediate account-enumeration oracle.
      this.dummyVerifierPromise ??= hashFounderSecret(
        "MysticOS non-account timing sentinel secret",
      );
      const dummyVerifier = await this.dummyVerifierPromise;
      await verifyFounderSecret(secret, dummyVerifier);
      return null;
    }

    const valid = await verifyFounderSecret(secret, credential.verifier);
    if (!valid) return null;

    this.rateLimiter.recordSuccess(sourceKey);
    return { ...credential };
  }
}
