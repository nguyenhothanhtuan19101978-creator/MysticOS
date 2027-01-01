import type { SecurityContext } from "../core/security/context/SecurityContextTypes";

export function assertFounderApplicationBootstrapAllowed(
  context: SecurityContext | null,
): asserts context is SecurityContext {
  const authenticatedAt = context?.authentication.authenticatedAt;

  const allowed =
    context !== null &&
    context.status === "VALID" &&
    context.identity !== null &&
    context.identity.type === "FOUNDER" &&
    context.identity.verified === true &&
    context.identity.id.trim().length > 0 &&
    context.authentication.status === "AUTHENTICATED" &&
    typeof authenticatedAt === "number" &&
    Number.isSafeInteger(authenticatedAt) &&
    authenticatedAt > 0 &&
    context.session.status === "ACTIVE" &&
    typeof context.session.sessionId === "string" &&
    context.session.sessionId.trim().length > 0 &&
    context.authorization.capabilities.includes("EVIDENCE_READ");

  if (!allowed) {
    throw new Error(
      "[MYSTICOS-BOOT] Protected application bootstrap requires an authenticated, verified Founder context with an active session and EVIDENCE_READ.",
    );
  }
}
