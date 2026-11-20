import {
    FounderAuthenticationGateway,
} from "./FounderAuthenticationGateway";

import {
    defaultDenyFounderAuthenticationSource,
} from "./DefaultDenyFounderAuthenticationSource";

import type {
    FounderAuthenticationSource,
} from "./FounderAuthenticationSource";

import {
    bootstrapFounderSecurityContext,
} from "../context/SecurityContextBootstrap";

import {
    securityContextManager,
} from "../context/SecurityContextManager";

import { sessionManager } from "../SessionManager";

export class FounderAuthenticationRuntime {
    private readonly source: FounderAuthenticationSource;

    constructor(
        source: FounderAuthenticationSource =
            defaultDenyFounderAuthenticationSource,
    ) {
        this.source = source;
    }

    deactivate(): void {
        const context = securityContextManager.getContext();
        const sessionId = context?.session.sessionId;
        if (sessionId) {
            sessionManager.revokeSession(sessionId);
        }
        securityContextManager.clearContext();
    }

    async activate(
    secret?: string,
    deviceFingerprint?: string,
): Promise<{ success: boolean; reason: string }> {
    const context = bootstrapFounderSecurityContext().context;
    const gateway = new FounderAuthenticationGateway(this.source);
    const result = await gateway.authenticate(
        context,
        secret,
        deviceFingerprint,
    );
        securityContextManager.setContext(result.context);

console.log(
  "[SECCTX-AUTH-ACTIVATED]",
  JSON.stringify({
    success: result.success,
    reason: result.reason,
    contextId: result.context.contextId,
    status: result.context.status,
    identityId: result.context.identity?.id ?? null,
    authentication: {
      status: result.context.authentication.status,
      provider: result.context.authentication.provider,
      authenticatedAt:
        result.context.authentication.authenticatedAt,
    },
    session: {
      sessionId: result.context.session.sessionId,
      status: result.context.session.status,
    },
    capabilities: result.context.authorization.capabilities,
  }),
);
        return {
            success: result.success,
            reason: result.reason,
        };
    }
}

export const founderAuthenticationRuntime =
    new FounderAuthenticationRuntime();