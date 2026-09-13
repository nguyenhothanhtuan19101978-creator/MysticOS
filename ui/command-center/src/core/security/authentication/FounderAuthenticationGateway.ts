import type { SecurityContext } from "../context/SecurityContextTypes";

import {
    founderAuthenticationActivation,
    FounderAuthenticationActivation,
} from "./FounderAuthenticationActivation";

import type {
    FounderAuthenticationSource,
} from "./FounderAuthenticationSource";

export interface FounderAuthenticationGatewayResult {
    success: boolean;
    context: SecurityContext;
    reason: string;
}

export class FounderAuthenticationGateway {

    private readonly source: FounderAuthenticationSource;
    private readonly activation: FounderAuthenticationActivation;

    constructor(
        source: FounderAuthenticationSource,
        activation: FounderAuthenticationActivation =
            founderAuthenticationActivation,
    ) {
        this.source = source;
        this.activation = activation;
    }

    async authenticate(
    context: SecurityContext,
    secret?: string,
    deviceFingerprint?: string,
): Promise<FounderAuthenticationGatewayResult> {

        const assertion =
    await this.source.authenticate(
        secret,
        deviceFingerprint,
    );

        if (!assertion) {
            return {
                success: false,
                context,
                reason:
                    "Trusted Founder authentication assertion unavailable",
            };
        }

        if (!assertion.authenticated) {
            return {
                success: false,
                context,
                reason:
                    "Trusted Founder authentication assertion rejected",
            };
        }

        if (!assertion.identityId) {
            return {
                success: false,
                context,
                reason:
                    "Trusted Founder authentication assertion has no identity",
            };
        }

        if (!assertion.authenticatedAt) {
            return {
                success: false,
                context,
                reason:
                    "Trusted Founder authentication assertion has no timestamp",
            };
        }

        if (
            !context.identity ||
            context.identity.id !== assertion.identityId
        ) {
            return {
                success: false,
                context,
                reason:
                    "Founder authentication identity mismatch",
            };
        }

        const result =
            this.activation.activateFromAuthentication(
                context,
                assertion,
            );

        return {
            success: result.success,
            context: result.context,
            reason: result.reason,
        };
    }
}
