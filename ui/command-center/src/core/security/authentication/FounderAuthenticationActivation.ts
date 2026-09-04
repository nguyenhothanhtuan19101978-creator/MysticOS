import type {
    FounderMFA,
} from "../../governance/auth/FounderMFA";

import type {
    SecurityContext,
} from "../context/SecurityContextTypes";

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
                    reason:
                        "Founder MFA authentication failed",
                    authenticatedAt: null,
                },
                reason:
                    "Founder MFA authentication failed",
            };
        }

        const authentication: AuthenticationResult = {
            authenticated: true,
            provider: "SECONDARY",
            identityId:
                mfaSession.founderId,
            reason:
                "Founder MFA authentication succeeded",
            authenticatedAt:
                mfaSession.authenticatedAt,
        };

        const authenticatedContext =
            authenticationSecurityContextBridge.apply(
                context,
                authentication,
            );

        const activeContext =
            authenticationSessionBinding.bind(
                authenticatedContext,
                authentication,
            );

        const activatedContext: SecurityContext = {
            ...activeContext,
            authorization: {
                capabilities: [
                    "EVIDENCE_READ",
                ],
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