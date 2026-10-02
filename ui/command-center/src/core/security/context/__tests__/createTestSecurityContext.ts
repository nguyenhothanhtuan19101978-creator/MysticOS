import type {
    SecurityContext,
} from "../SecurityContextTypes";


export function createTestSecurityContext(
    overrides:
        Partial<SecurityContext> = {},
):
    SecurityContext {

    const now =
        Date.now();

    return {

        contextId:
            "test-security-context",

        identity: {

            id:
                "test-founder",

            type:
                "FOUNDER",

            name:
                "Test Founder",

            source:
                "TEST",

            verified:
                true,

            createdAt:
                now,

        },

        authentication: {

            status:
                "AUTHENTICATED",

            provider:
                "TEST",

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

            capabilities: [
                "EVIDENCE_READ",
            ],

        },

        evidence: {

            verificationId:
                "test-verification",

            evidenceIds:
                [],

        },

        status:
            "VALID",

        createdAt:
            now,

        updatedAt:
            now,

        ...overrides,

    };

}
