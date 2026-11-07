import {
  founderIdentityBootstrap,
} from "../../core/security/identity/FounderIdentityBootstrap";

import {
  createSecurityContext,
} from "../../core/security/context/SecurityContext";

import {
  founderAuthenticationActivation,
} from "../../core/security/authentication/FounderAuthenticationActivation";

import {
  securityContextManager,
} from "../../core/security/context/SecurityContextManager";


console.log("[LIVE-TEST][SECURITY] BEFORE IDENTITY BOOTSTRAP");
const identity =
  founderIdentityBootstrap.bootstrap();
console.log("[LIVE-TEST][SECURITY] AFTER IDENTITY BOOTSTRAP", identity.id);


console.log("[LIVE-TEST][SECURITY] BEFORE CREATE CONTEXT");
const context =
  createSecurityContext(
    identity,
  );
console.log("[LIVE-TEST][SECURITY] AFTER CREATE CONTEXT", context.contextId);


const assertion = {
  authenticated: true as const,
  provider: "SECONDARY" as const,
  identityId: identity.id,
  authenticatedAt: Date.now(),
  reason:
    "Live test trusted Founder authentication",
};


console.log("[LIVE-TEST][SECURITY] BEFORE AUTHENTICATION ACTIVATION");
const result =
  founderAuthenticationActivation
    .activateFromAuthentication(
      context,
      assertion,
    );
console.log("[LIVE-TEST][SECURITY] AFTER AUTHENTICATION ACTIVATION", result.success, result.reason);


if (!result.success) {
  throw new Error(
    `Live Founder authentication activation failed: ${result.reason}`,
  );
}


console.log("[LIVE-TEST][SECURITY] BEFORE SECURITY CONTEXT PUBLISH");
securityContextManager.setContext(
  result.context,
);
console.log("[LIVE-TEST][SECURITY] AFTER SECURITY CONTEXT PUBLISH");


console.log("[LIVE-TEST][SECURITY] BEFORE CONTEXT ASSERTIONS");
if (
  result.context.status !== "VALID" ||
  result.context.authentication.status !== "AUTHENTICATED" ||
  result.context.session.status !== "ACTIVE" ||
  !result.context.authorization.capabilities.includes(
    "EVIDENCE_READ",
  )
) {
  throw new Error(
    "Live Founder SecurityContext activation did not produce a valid EVIDENCE_READ context",
  );
}


console.log(
  "[LIVE-TEST] Founder SecurityContext ACTIVE",
);