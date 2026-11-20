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

    async revalidate(): Promise<boolean> {
        const context = securityContextManager.getContext();
        const sessionId = context?.session.sessionId;
        if (
            !context ||
            context.status !== "VALID" ||
            context.authentication.status !== "AUTHENTICATED" ||
            context.session.status !== "ACTIVE" ||
            !sessionId ||
            !context.identity ||
            context.identity.type !== "FOUNDER" ||
            context.identity.verified !== true
        ) {
            this.deactivate();
            return false;
        }

        let assertion: Awaited<ReturnType<FounderAuthenticationSource["authenticate"]>> = null;
        try {
            assertion = await this.source.authenticate();
        } catch {
            assertion = null;
        }

        // A different login/logout may have replaced this context while the
        // network request was in flight. Never revoke a newer session.
        const latestContext = securityContextManager.getContext();
        if (latestContext !== context) {
            return Boolean(
                latestContext &&
                latestContext.status === "VALID" &&
                latestContext.authentication.status === "AUTHENTICATED" &&
                latestContext.authentication.provider === "ZALO" &&
                latestContext.session.status === "ACTIVE" &&
                latestContext.identity?.type === "FOUNDER" &&
                latestContext.identity.verified === true
            );
        }

        if (
            !assertion ||
            assertion.authenticated !== true ||
            !Number.isSafeInteger(assertion.authenticatedAt) ||
            assertion.authenticatedAt <= 0 ||
            assertion.identityId !== context.identity.id ||
            assertion.provider !== context.authentication.provider ||
            assertion.authenticatedAt !== context.authentication.authenticatedAt
        ) {
            this.deactivate();
            return false;
        }

        sessionManager.touchSession(sessionId);
        const localSession = sessionManager.getSession(sessionId);
        if (!localSession || localSession.status !== "active") {
            this.deactivate();
            return false;
        }

        securityContextManager.setContext({
            ...context,
            session: {
                ...context.session,
                lastActiveAt: localSession.lastActiveAt,
            },
            updatedAt: Date.now(),
        });
        return true;
    }

    async activate(
    secret?: string,
    deviceFingerprint?: string,
): Promise<{ success: boolean; reason: string }> {
    this.deactivate();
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