import type {
    SecurityContext,
} from "./SecurityContextTypes";

import {
    sessionManager,
} from "../SessionManager";

const COUNCIL_ID =
    "COUNCIL-AUTONOMOUS-001";

export function createCouncilSecurityContext():
    SecurityContext {

    const now =
        Date.now();

    const session =
        sessionManager.createSession(
            COUNCIL_ID,
        );

    return {
        contextId:
            crypto.randomUUID(),

        identity: {
            id:
                COUNCIL_ID,

            type:
                "COUNCIL",

            name:
                "MysticOS Council",

            source:
                "system-council-bootstrap",

            verified:
                true,

            createdAt:
                now,
        },

        authentication: {
            status:
                "AUTHENTICATED",

            provider:
                "SYSTEM_COUNCIL",

            authenticatedAt:
                now,
        },

        session: {
            sessionId:
                session.id,

            status:
                "ACTIVE",

            createdAt:
                session.createdAt,

            lastActiveAt:
                session.lastActiveAt,
        },

        authorization: {
            capabilities: [
                "EVIDENCE_READ",
            ],
        },

        evidence: {
            verificationId:
                null,

            evidenceIds:
                [],
        },

        status:
            "VALID",

        createdAt:
            now,

        updatedAt:
            now,
    };
}
