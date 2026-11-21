import { createHash, randomBytes } from "node:crypto";

import { FounderCredentialAuthenticator } from "./FounderCredentialAuthenticator.js";
import { FileFounderCredentialStore } from "./FileFounderCredentialStore.js";
import type { FounderStepUpIdentityResolver } from "../auth-contracts/FounderStepUpProof.js";

export interface FounderAuthenticatedSession {
  readonly founderId: string;
  readonly sessionId: string;
  readonly authenticatedAt: number;
  readonly lastActiveAt: number;
}

export interface StoredSession {
  readonly founderId: string;
  readonly sessionId: string;
  readonly credentialBinding: string;
  readonly authenticatedAt: number;
  lastActiveAt: number;
}

export interface FounderAuthenticationSessionStore {
  create(key: string, session: StoredSession, now: number, maximumSessions: number, maximumIdleMs: number, maximumLifetimeMs: number): boolean;
  get(key: string): StoredSession | null;
  touch(key: string, sessionId: string, now: number): boolean;
  delete(key: string): boolean;
  clear(): void;
  count(): number;
  prune(now: number, maximumIdleMs: number, maximumLifetimeMs: number): void;
  close(): void;
}

export interface FounderAuthenticationSessionServiceOptions {
  authenticator: FounderCredentialAuthenticator;
  store: Pick<FileFounderCredentialStore, "load">;
  identities: Pick<FounderStepUpIdentityResolver, "resolve">;
  now?: () => number;
  maximumIdleMs?: number;
  maximumLifetimeMs?: number;
  maximumSessions?: number;
  sessionStore?: FounderAuthenticationSessionStore;
}

/**
 * Founder login/session boundary backed by the configured shared store when deployed.
 *
 * A session is issued only after credential authentication succeeds, the
 * provisioned credential record is revalidated, and the authoritative identity
 * registry confirms the same active, verified FOUNDER. The registry is checked
 * again on every session resolution. Sessions contain identity metadata only;
 * they grant no SecurityCapability or recovery authority.
 */
export class FounderAuthenticationSessionService {
  private readonly authenticator: FounderCredentialAuthenticator;
  private readonly store: Pick<FileFounderCredentialStore, "load">;
  private readonly identities: Pick<FounderStepUpIdentityResolver, "resolve">;
  private readonly now: () => number;
  private readonly maximumIdleMs: number;
  private readonly maximumLifetimeMs: number;
  private readonly maximumSessions: number;
  private readonly sessionStore: FounderAuthenticationSessionStore | null;
  private readonly sessions = new Map<string, StoredSession>();

  constructor(options: FounderAuthenticationSessionServiceOptions) {
    this.authenticator = options.authenticator;
    this.store = options.store;
    this.identities = options.identities;
    this.sessionStore = options.sessionStore ?? null;
    this.now = options.now ?? Date.now;
    this.maximumIdleMs = options.maximumIdleMs ?? 15 * 60 * 1000;
    this.maximumLifetimeMs = options.maximumLifetimeMs ?? 8 * 60 * 60 * 1000;
    this.maximumSessions = options.maximumSessions ?? 128;
    if (
      !Number.isFinite(this.maximumIdleMs) || this.maximumIdleMs <= 0 ||
      !Number.isFinite(this.maximumLifetimeMs) ||
      this.maximumLifetimeMs < this.maximumIdleMs ||
      !Number.isInteger(this.maximumSessions) || this.maximumSessions < 1
    ) {
      throw new Error("Invalid Founder session limits.");
    }
  }

  async login(secret: string, trustedSourceKey: string): Promise<string | null> {
    const authenticatedCredential = await this.authenticator.authenticateWithCredential(
      secret,
      trustedSourceKey,
    );
    if (!authenticatedCredential) return null;

    // Bind the new session to the same credential version that was actually
    // verified. A replacement between scrypt verification and this read fails
    // closed rather than issuing a session for a different Founder record.
    const currentCredential = await this.store.load();
    if (
      !currentCredential ||
      currentCredential.schemaVersion !== authenticatedCredential.schemaVersion ||
      currentCredential.founderId !== authenticatedCredential.founderId ||
      currentCredential.verifier !== authenticatedCredential.verifier ||
      currentCredential.deviceFingerprint !== authenticatedCredential.deviceFingerprint ||
      currentCredential.createdAt !== authenticatedCredential.createdAt ||
      typeof currentCredential.founderId !== "string" ||
      currentCredential.founderId.length === 0
    ) return null;

    if (!await this.hasActiveFounderIdentity(currentCredential.founderId)) return null;

    // Re-read after the asynchronous registry lookup so a credential replacement
    // during identity resolution cannot receive a session.
    let finalCredential: Awaited<ReturnType<FileFounderCredentialStore["load"]>>;
    try {
      finalCredential = await this.store.load();
    } catch {
      return null;
    }
    if (!finalCredential || this.credentialBinding(finalCredential) !==
        this.credentialBinding(currentCredential)) return null;

    const now = this.readClock();
    if (now === null) return null;
    try { this.pruneExpired(now); } catch { return null; }
    const token = randomBytes(32).toString("hex");
    const session: StoredSession = {
      founderId: currentCredential.founderId,
      sessionId: randomBytes(16).toString("hex"),
      credentialBinding: this.credentialBinding(currentCredential),
      authenticatedAt: now,
      lastActiveAt: now,
    };
    return this.persistSession(token, session, now) ? token : null;
  }

  /**
   * Issues a Founder session after the trusted Zalo service attests that the
   * currently authenticated Zalo account owns the durable one-to-one link.
   * The HTTP boundary must authenticate that service assertion before calling
   * this method; this method independently revalidates the provisioned Founder
   * credential and authoritative identity registry.
   */
  async loginWithLinkedIdentity(founderId: string): Promise<string | null> {
    if (typeof founderId !== "string" || founderId.length === 0 ||
        founderId.length > 128 || founderId.trim() !== founderId) return null;
    let credential: Awaited<ReturnType<FileFounderCredentialStore["load"]>>;
    try {
      credential = await this.store.load();
    } catch {
      return null;
    }
    if (!credential || credential.schemaVersion !== 1 ||
        credential.founderId !== founderId ||
        typeof credential.verifier !== "string" ||
        typeof credential.deviceFingerprint !== "string" ||
        !Number.isSafeInteger(credential.createdAt) || credential.createdAt <= 0) return null;
    if (!await this.hasActiveFounderIdentity(founderId)) return null;
    let finalCredential: Awaited<ReturnType<FileFounderCredentialStore["load"]>>;
    try {
      finalCredential = await this.store.load();
    } catch {
      return null;
    }
    if (!finalCredential ||
        this.credentialBinding(finalCredential) !== this.credentialBinding(credential)) return null;
    return this.createSession(founderId, credential);
  }

  async resolve(token: string): Promise<FounderAuthenticatedSession | null> {
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return null;
    const key = this.digest(token);
    const session = this.readSession(key);
    if (!session) return null;

    // Revalidate the credential binding on every resolution. A credential
    // replacement/removal invalidates all sessions bound to the old snapshot.
    let currentCredential: Awaited<ReturnType<FileFounderCredentialStore["load"]>>;
    try {
      currentCredential = await this.store.load();
    } catch {
      this.clearSessions();
      return null;
    }
    if (!currentCredential ||
        this.credentialBinding(currentCredential) !== session.credentialBinding) {
      // There is one provisioned Founder identity; a changed/unreadable source
      // invalidates every process-local session, not just the presented token.
      this.clearSessions();
      return null;
    }

    // Re-resolve the identity on every request. Registry revocation or
    // unavailability invalidates every process-local Founder session.
    if (!await this.hasActiveFounderIdentity(session.founderId)) {
      this.clearSessions();
      return null;
    }

    // Re-read credentials after the registry await and re-check session identity
    // so a concurrent credential replacement or logout cannot be resurrected.
    let finalCredential: Awaited<ReturnType<FileFounderCredentialStore["load"]>>;
    try {
      finalCredential = await this.store.load();
    } catch {
      this.clearSessions();
      return null;
    }
    if (!finalCredential || this.credentialBinding(finalCredential) !== session.credentialBinding) {
      this.clearSessions();
      return null;
    }
    const latest = this.readSession(key);
    if (!latest || latest.sessionId !== session.sessionId) return null;
    const now = this.readClock();
    if (now === null) return null;
    if (this.isExpired(latest, now)) {
      this.deleteSession(key);
      return null;
    }
    if (!this.touchSession(key, latest.sessionId, now)) return null;
    return {
      founderId: latest.founderId,
      sessionId: latest.sessionId,
      authenticatedAt: latest.authenticatedAt,
      lastActiveAt: now,
    };
  }

  revoke(token: string): boolean {
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return false;
    return this.deleteSession(this.digest(token));
  }

  get activeSessionCount(): number {
    try { return this.sessionStore?.count() ?? this.sessions.size; } catch { return 0; }
  }

  close(): void {
    this.sessionStore?.close();
  }

  private createSession(founderId: string, credential: NonNullable<Awaited<ReturnType<FileFounderCredentialStore["load"]>>>): string | null {
    const now = this.readClock();
    if (now === null) return null;
    try { this.pruneExpired(now); } catch { return null; }
    const token = randomBytes(32).toString("hex");
    const session: StoredSession = {
      founderId,
      sessionId: randomBytes(16).toString("hex"),
      credentialBinding: this.credentialBinding(credential),
      authenticatedAt: now,
      lastActiveAt: now,
    };
    return this.persistSession(token, session, now) ? token : null;
  }

  private async hasActiveFounderIdentity(identityId: string): Promise<boolean> {
    try {
      const identity = await this.identities.resolve(identityId);
      return identity !== null && identity.id === identityId &&
        identity.type === "FOUNDER" && identity.verified === true && identity.active === true;
    } catch {
      return false;
    }
  }

  private readClock(): number | null {
    try {
      const value = this.now();
      return Number.isFinite(value) && value >= 0 ? value : null;
    } catch {
      return null;
    }
  }

  private isExpired(session: StoredSession, now: number): boolean {
    // Expire at the boundary, not one clock tick after the configured limit.
    return now < session.lastActiveAt ||
      now - session.lastActiveAt >= this.maximumIdleMs ||
      now < session.authenticatedAt ||
      now - session.authenticatedAt >= this.maximumLifetimeMs;
  }

  private pruneExpired(now: number): void {
    if (this.sessionStore) {
      this.sessionStore.prune(now, this.maximumIdleMs, this.maximumLifetimeMs);
      return;
    }
    for (const [key, session] of this.sessions) {
      if (this.isExpired(session, now)) this.sessions.delete(key);
    }
  }

  private persistSession(token: string, session: StoredSession, now: number): boolean {
    const key = this.digest(token);
    if (this.sessionStore) {
      try {
        return this.sessionStore.create(key, session, now, this.maximumSessions, this.maximumIdleMs, this.maximumLifetimeMs);
      } catch { return false; }
    }
    if (this.sessions.size >= this.maximumSessions) return false;
    this.sessions.set(key, session);
    return true;
  }

  private readSession(key: string): StoredSession | null {
    if (this.sessionStore) {
      try { return this.sessionStore.get(key); } catch { return null; }
    }
    return this.sessions.get(key) ?? null;
  }

  private touchSession(key: string, sessionId: string, now: number): boolean {
    if (this.sessionStore) {
      try { return this.sessionStore.touch(key, sessionId, now); } catch { return false; }
    }
    const session = this.sessions.get(key);
    if (!session || session.sessionId !== sessionId) return false;
    session.lastActiveAt = now;
    return true;
  }

  private deleteSession(key: string): boolean {
    if (this.sessionStore) {
      try { return this.sessionStore.delete(key); } catch { return false; }
    }
    return this.sessions.delete(key);
  }

  private clearSessions(): void {
    if (this.sessionStore) {
      try { this.sessionStore.clear(); } catch { /* Fail closed: callers still receive no session. */ }
    } else this.sessions.clear();
  }

  private credentialBinding(credential: NonNullable<Awaited<ReturnType<FileFounderCredentialStore["load"]>>>): string {
    // Hash a canonical tuple; never retain the password verifier in session state.
    const tuple = JSON.stringify([
      credential.schemaVersion,
      credential.founderId,
      credential.verifier,
      credential.deviceFingerprint,
      credential.createdAt,
    ]);
    return createHash("sha256").update(tuple, "utf8").digest("hex");
  }

  private digest(token: string): string {
    return createHash("sha256").update(token, "utf8").digest("hex");
  }
}
