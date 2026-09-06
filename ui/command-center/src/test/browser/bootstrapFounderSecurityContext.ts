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


const identity =
  founderIdentityBootstrap.bootstrap();


const context =
  createSecurityContext(
    identity,
  );


const assertion = {
  authenticated: true as const,
  provider: "SECONDARY" as const,
  identityId: identity.id,
  authenticatedAt: Date.now(),
  reason:
    "Live test trusted Founder authentication",
};


const result =
  founderAuthenticationActivation
    .activateFromAuthentication(
      context,
      assertion,
    );


if (!result.success) {
  throw new Error(
    `Live Founder authentication activation failed: ${result.reason}`,
  );
}


securityContextManager.setContext(
  result.context,
);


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