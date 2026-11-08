import type {
  SecurityCapability,
  SecurityContext,
} from "../../../security/context/SecurityContextTypes.js";

import {
  COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
  type CouncilRealityRecoveryAuthorizer,
  type CouncilRealityRecoveryOperator,
} from "./CouncilRealityInspectionRecoveryAudit.js";

export interface CouncilRealityRecoverySessionResolver {
  /**
   * Resolve an opaque credential against a trusted server-side session store.
   * Implementations must not construct a context from caller-supplied claims.
   */
  resolveSession(sessionCredential: string): Promise<SecurityContext | null>;
}

/**
 * Server-side authorizer for recovery review.
 *
 * SecurityContextManager is deliberately not consulted: its singleton is not
 * a server session store and is not proof that an HTTP caller owns a session.
 * The injected resolver must validate the opaque credential against trusted
 * server-side session state.
 */
export class CouncilRealityInspectionRecoverySessionAuthorizer
implements CouncilRealityRecoveryAuthorizer {
  private readonly resolver: CouncilRealityRecoverySessionResolver;
  private readonly now: () => number;
  private readonly maximumIdleMs: number;

  constructor(options: {
    resolver: CouncilRealityRecoverySessionResolver;
    now?: () => number;
    maximumIdleMs?: number;
  }) {
    this.resolver = options.resolver;
    this.now = options.now ?? (() => Date.now());
    this.maximumIdleMs = options.maximumIdleMs ?? 15 * 60 * 1000;
    if (!Number.isFinite(this.maximumIdleMs) || this.maximumIdleMs <= 0) {
      throw new Error("Recovery review session idle limit must be positive.");
    }
  }

  async hasCapability(
    operator: CouncilRealityRecoveryOperator,
    capability: typeof COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
  ): Promise<boolean> {
    if (capability !== COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY) return false;
    if (
      typeof operator.sessionCredential !== "string" ||
      operator.sessionCredential.length < 32 ||
      operator.sessionCredential.length > 512 ||
      /\s/.test(operator.sessionCredential)
    ) return false;

    const context = await this.resolver.resolveSession(operator.sessionCredential);
    if (!context || !this.isValidContext(context, operator.operatorId, capability)) {
      return false;
    }
    return true;
  }

  private isValidContext(
    context: SecurityContext,
    operatorId: string,
    capability: SecurityCapability,
  ): boolean {
    const now = this.now();
    const lastActiveAt = context.session.lastActiveAt;
    const authenticatedAt = context.authentication.authenticatedAt;

    return context.status === "VALID" &&
      context.identity !== null &&
      context.identity.verified === true &&
      context.identity.id === operatorId &&
      context.identity.type === "FOUNDER" &&
      context.authentication.status === "AUTHENTICATED" &&
      typeof authenticatedAt === "number" &&
      Number.isFinite(authenticatedAt) &&
      authenticatedAt <= now &&
      context.session.status === "ACTIVE" &&
      typeof context.session.sessionId === "string" &&
      context.session.sessionId.length > 0 &&
      typeof lastActiveAt === "number" &&
      Number.isFinite(lastActiveAt) &&
      lastActiveAt <= now &&
      now - lastActiveAt <= this.maximumIdleMs &&
      context.authorization.capabilities.includes(capability);
  }
}
