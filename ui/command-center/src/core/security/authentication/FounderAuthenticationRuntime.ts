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

// Shared across runtime instances so logout from a separate UI action can
// invalidate an authentication request started by an older instance.
let founderActivationGeneration = 0;

export class FounderAuthenticationRuntime {
    private readonly source: FounderAuthenticationSource;

    constructor(
        source: FounderAuthenticationSource =
            defaultDenyFounderAuthenticationSource,
    ) {
        this.source = source;
    }

    deactivate(): void {
        // Invalidate every authentication attempt that is still awaiting I/O.
        founderActivationGeneration += 1;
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
        const generation = founderActivationGeneration;
        const context = bootstrapFounderSecurityContext().context;
        const gateway = new FounderAuthenticationGateway(this.source);

        let result: Awaited<ReturnType<FounderAuthenticationGateway["authenticate"]>>;
        try {
            result = await gateway.authenticate(
                context,
                secret,
                deviceFingerprint,
            );
        } catch {
            if (generation !== founderActivationGeneration) {
                return {
                    success: false,
                    reason: "Founder authentication attempt superseded",
                };
            }
            securityContextManager.setContext(context);
            return {
                success: false,
                reason: "Founder authentication could not be completed",
            };
        }

        // A later login or logout always wins over this in-flight attempt.
        if (generation !== founderActivationGeneration) {
            return {
                success: false,
                reason: "Founder authentication attempt superseded",
            };
        }

        securityContextManager.setContext(result.context);
        return {
            success: result.success,
            reason: result.reason,
        };
    }
}

export const founderAuthenticationRuntime =
    new FounderAuthenticationRuntime();