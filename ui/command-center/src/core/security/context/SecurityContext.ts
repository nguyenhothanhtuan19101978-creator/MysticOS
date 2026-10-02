import type {
    IdentityContext,
} from "../identity/IdentityTypes";

import type {
    SecurityCapability,
    SecurityContext,
} from "./SecurityContextTypes";


export function createSecurityContext(
    identity: IdentityContext | null = null,
): SecurityContext {

    const now =
        Date.now();

    return {

        contextId:
            crypto.randomUUID(),

        identity,

        authentication: {

            status:
                "UNAUTHENTICATED",

            provider:
                "",

            authenticatedAt:
                null,

        },

        session: {

            sessionId:
                null,

            status:
                "INACTIVE",

            createdAt:
                null,

            lastActiveAt:
                null,

        },

        authorization: {

            capabilities:
                [] as SecurityCapability[],

        },

        evidence: {

            verificationId:
                null,

            evidenceIds:
                [],

        },

        status:
            "INVALID",

        createdAt:
            now,

        updatedAt:
            now,

    };

}
