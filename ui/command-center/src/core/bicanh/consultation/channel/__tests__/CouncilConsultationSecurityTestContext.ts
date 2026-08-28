import {
    createSecurityContext,
} from "../../../../security/context/SecurityContext";

import type {
    SecurityContext,
} from "../../../../security/context/SecurityContextTypes";


export function createCouncilConsultationTestSecurityContext():
    SecurityContext {


    const context =
        createSecurityContext({

            id:
                "council-test-identity",

            type:
                "COUNCIL",

            name:
                "Council Test Member",

            source:
                "vitest",

            verified:
                true,

            createdAt:
                Date.now(),

        });


    const now =
        Date.now();


    return {

        ...context,

        authentication: {

            status:
                "AUTHENTICATED",

            provider:
                "test-authentication-provider",

            authenticatedAt:
                now,

        },

        session: {

            sessionId:
                "test-session",

            status:
                "ACTIVE",

            createdAt:
                now,

            lastActiveAt:
                now,

        },

        authorization: {

            capabilities:
                [

                    "EVIDENCE_READ",

                ],

        },

        status:
            "VALID",

        updatedAt:
            now,

    };

}