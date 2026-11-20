import type { FounderMFA } from "../../governance/auth/FounderMFA";
import type { SecurityContext } from "../context/SecurityContextTypes";

import {
    authenticationSecurityContextBridge,
} from "./bridge/AuthenticationSecurityContextBridge";

import {
    authenticationSessionBinding,
} from "./bridge/AuthenticationSessionBinding";

import type {
    AuthenticationResult,
} from "./AuthenticationTypes";

export interface FounderAuthenticationActivationResult {
    success: boolean;
    context: SecurityContext;
    authentication: AuthenticationResult;
    reason: string;
}

export class FounderAuthenticationActivation {

    /**
     * Legacy/local MFA activation.
     *
     * Kept for existing tests and historical compatibility.
     * Production authentication should enter through
     * activateFromAuthentication().
     */
    activate(
        context: SecurityContext,
        mfa: FounderMFA,
        founderId: string,
        secret: string,
        deviceFingerprint: string,
    ): FounderAuthenticationActivationResult {

        const mfaSession =
            mfa.authenticate(
                founderId,
                secret,
                deviceFingerprint,
            );

        if (!mfaSession) {
            return {
                success: false,
                context,
                authentication: {
                    authenticated: false,
                    provider: "SECONDARY",
                    identityId: null,
                    reason: "Founder MFA authentication failed",
                    authenticatedAt: null,
                },
                reason: "Founder MFA authentication failed",
            };
        }

        const authentication: AuthenticationResult = {
            authenticated: true,
            provider: "SECONDARY",
            identityId: mfaSession.founderId,
            reason: "Founder MFA authentication succeeded",
            authenticatedAt: mfaSession.authenticatedAt,
        };

        return this.activateFromAuthentication(
            context,
            authentication,
        );
    }

    /**
     * Production activation boundary.
     *
     * The authentication source is responsible for proving identity.
     * This method only converts that trusted authentication result into
     * the internal SecurityContext lifecycle.
     *
     * No secret, password, recovery code, or credential material is
     * processed here.
     */
    activateFromAuthentication(
        context: SecurityContext,
        authentication: AuthenticationResult,
    ): FounderAuthenticationActivationResult {

        if (!authentication.authenticated) {
            return {
                success: false,
                context,
                authentication,
                reason:
                    "Founder authentication activation rejected: authentication failed",
            };
        }

        if (!authentication.identityId) {
            return {
                success: false,
                context,
                authentication,
                reason:
                    "Founder authentication activation rejected: identity missing",
            };
        }

        if (!authentication.authenticatedAt) {
            return {
                success: false,
                context,
                authentication,
                reason:
                    "Founder authentication activation rejected: authentication timestamp missing",
            };
        }

        if (!context.identity) {
            return {
                success: false,
                context,
                authentication,
                reason:
                    "Founder authentication activation rejected: security identity missing",
            };
        }

        if (context.identity.type !== "FOUNDER" || context.identity.verified !== true) {
            return {
                success: false,
                context,
                authentication,
                reason:
                    "Founder authentication activation rejected: security identity is not a verified Founder",
            };
        }

        if (context.identity.id !== authentication.identityId) {
            return {
                success: false,
                context,
                authentication,
                reason:
                    "Founder authentication activation rejected: identity mismatch",
            };
        }

        const authenticatedContext =
            authenticationSecurityContextBridge.apply(
                context,
                authentication,
            );

        if (
            authenticatedContext.authentication.status !==
            "AUTHENTICATED"
        ) {
            return {
                success: false,
                context: authenticatedContext,
                authentication,
                reason:
                    "Founder authentication activation rejected by security context bridge",
            };
        }

        const activeContext =
            authenticationSessionBinding.bind(
                authenticatedContext,
                authentication,
            );

        if (
            activeContext.session.status !==
            "ACTIVE"
        ) {
            return {
                success: false,
                context: activeContext,
                authentication,
                reason:
                    "Founder authentication activation rejected by session binding",
            };
        }

        const activatedContext: SecurityContext = {
            ...activeContext,
            authorization: {
                capabilities: ["EVIDENCE_READ"],
            },
            status: "VALID",
            updatedAt: Date.now(),
        };

        return {
            success: true,
            context: activatedContext,
            authentication,
            reason:
                "Founder authentication activated",
        };
    }
}

export const founderAuthenticationActivation =
    new FounderAuthenticationActivation();
