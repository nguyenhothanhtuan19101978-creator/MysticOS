import type {
    SecurityContext
} from "../context/SecurityContextTypes";

import type {
    AuthorizationResult
} from "../authorization/AuthorizationTypes";

import type {
    RevocationResult
} from "../revocation/RevocationTypes";

import {
    securityEvidenceService
} from "./SecurityEvidenceService";


export class SecurityEvidenceBinding {


    recordIdentityVerification(
        context: SecurityContext,
        reason: string
    ) {

        return securityEvidenceService.record({

            eventType:
                "IDENTITY_VERIFIED",

            contextId:
                context.contextId,

            identityId:
                context.identity?.id ??
                null,

            reason,

        });

    }


    recordAuthentication(
        context: SecurityContext,
        success: boolean,
        reason: string
    ) {

        return securityEvidenceService.record({

            eventType:
                success
                    ? "AUTHENTICATION_SUCCEEDED"
                    : "AUTHENTICATION_FAILED",

            contextId:
                context.contextId,

            identityId:
                context.identity?.id ??
                null,

            provider:
                context.authentication.provider ||
                null,

            reason,

        });

    }


    recordAuthorization(
        context: SecurityContext,
        result: AuthorizationResult
    ) {

        return securityEvidenceService.record({

            eventType:
                result.allowed
                    ? "AUTHORIZATION_GRANTED"
                    : "AUTHORIZATION_DENIED",

            contextId:
                context.contextId,

            identityId:
                context.identity?.id ??
                null,

            provider:
                context.authentication.provider ||
                null,

            capability:
                result.capability,

            resource:
                result.resource,

            reason:
                result.reason,

        });

    }


    recordRevocation(
        context: SecurityContext,
        result: RevocationResult
    ) {

        return securityEvidenceService.record({

            eventType:
                "SECURITY_CONTEXT_REVOKED",

            contextId:
                context.contextId,

            identityId:
                context.identity?.id ??
                null,

            provider:
                context.authentication.provider ||
                null,

            reason:
                result.reason,

        });

    }

}


export const securityEvidenceBinding =
    new SecurityEvidenceBinding();