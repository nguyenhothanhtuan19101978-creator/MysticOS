import { createHash, randomBytes } from "node:crypto";

import type { SecurityContext } from "../../../security/context/SecurityContextTypes.js";
import {
  COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
} from "./CouncilRealityInspectionRecoveryAudit.js";
import type {
  CouncilRealityRecoverySessionResolver,
} from "./CouncilRealityInspectionRecoverySessionAuthorizer.js";

interface StoredSession {
  readonly context: SecurityContext;
  lastActiveAt: number;
}

/**
 * Process-local server-side session registry for a trusted server authentication
 * boundary. It is intentionally NOT connected to the browser SessionManager.
 *
 * The caller of issueFromTrustedAuthentication must already have verified the
 * authentication assertion on the server. This class does not authenticate
 * passwords, MFA, browser claims, or request-body identity.
 *
 * Credentials are random 256-bit bearer tokens. Only SHA-256 digests are held
 * in memory. Process restart invalidates all sessions; use a durable,
 * server-controlled implementation before multi-process/production deployment.
 */
export class CouncilRealityInspectionRecoveryServerSessionRegistry
implements CouncilRealityRecoverySessionResolver {
  private readonly sessions = new Map<string, StoredSession>();
  private readonly now: () => number;
  private readonly maximumIdleMs: number;

  constructor(options: {
    now?: () => number;
    maximumIdleMs?: number;
  } = {}) {
    this.now = options.now ?? (() => Date.now());
    this.maximumIdleMs = options.maximumIdleMs ?? 15 * 60 * 1000;
    if (!Number.isFinite(this.maximumIdleMs) || this.maximumIdleMs <= 0) {
      throw new Error("Recovery server session idle limit must be positive.");
    }
  }

  issueFromTrustedAuthentication(context: SecurityContext): string {
    const now = this.now();
    const lastActiveAt = context.session.lastActiveAt;
    if (
      context.status !== "VALID" ||
      !context.identity ||
      context.identity.type !== "FOUNDER" ||
      context.identity.verified !== true ||
      context.authentication.status !== "AUTHENTICATED" ||
      !Number.isFinite(context.authentication.authenticatedAt) ||
      context.authentication.authenticatedAt === null ||
      context.authentication.authenticatedAt > now ||
      context.session.status !== "ACTIVE" ||
      !context.session.sessionId ||
      typeof lastActiveAt !== "number" ||
      !Number.isFinite(lastActiveAt) ||
      lastActiveAt > now ||
      now - lastActiveAt > this.maximumIdleMs ||
      !context.authorization.capabilities.includes(COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY)
    ) {
      throw new Error("Trusted authentication context is not eligible for recovery review session issuance.");
    }

    const credential = randomBytes(32).toString("hex");
    const digest = this.digest(credential);
    const snapshot: SecurityContext = {
      ...context,
      identity: { ...context.identity },
      authentication: { ...context.authentication },
      session: { ...context.session, lastActiveAt: now },
      authorization: { capabilities: [...context.authorization.capabilities] },
      evidence: {
        verificationId: context.evidence.verificationId,
        evidenceIds: [...context.evidence.evidenceIds],
      },
      updatedAt: now,
    };
    this.sessions.set(digest, { context: snapshot, lastActiveAt: now });
    return credential;
  }

  async resolveSession(sessionCredential: string): Promise<SecurityContext | null> {
    if (!/^[a-f0-9]{64}$/.test(sessionCredential)) return null;
    const digest = this.digest(sessionCredential);
    const stored = this.sessions.get(digest);
    if (!stored) return null;

    const now = this.now();
    if (
      stored.context.status !== "VALID" ||
      stored.context.session.status !== "ACTIVE" ||
      now < stored.lastActiveAt ||
      now - stored.lastActiveAt > this.maximumIdleMs
    ) {
      this.sessions.delete(digest);
      return null;
    }

    stored.lastActiveAt = now;
    stored.context.session.lastActiveAt = now;
    stored.context.updatedAt = now;
    return this.cloneContext(stored.context);
  }

  createSetCookieHeader(sessionCredential: string): string {
    if (!/^[a-f0-9]{64}$/.test(sessionCredential)) {
      throw new Error("Recovery session credential is invalid.");
    }
    const maxAgeSeconds = Math.max(1, Math.floor(this.maximumIdleMs / 1000));
    return `__Host-mysticos_recovery_session=${sessionCredential}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAgeSeconds}`;
  }

  createClearCookieHeader(): string {
    return "__Host-mysticos_recovery_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0";
  }

  revokeSession(sessionCredential: string): boolean {
    if (!/^[a-f0-9]{64}$/.test(sessionCredential)) return false;
    return this.sessions.delete(this.digest(sessionCredential));
  }

  get activeSessionCount(): number {
    return this.sessions.size;
  }

  private digest(credential: string): string {
    return createHash("sha256").update(credential, "utf8").digest("hex");
  }

  private cloneContext(context: SecurityContext): SecurityContext {
    return {
      ...context,
      identity: context.identity ? { ...context.identity } : null,
      authentication: { ...context.authentication },
      session: { ...context.session },
      authorization: { capabilities: [...context.authorization.capabilities] },
      evidence: {
        verificationId: context.evidence.verificationId,
        evidenceIds: [...context.evidence.evidenceIds],
      },
    };
  }
}
