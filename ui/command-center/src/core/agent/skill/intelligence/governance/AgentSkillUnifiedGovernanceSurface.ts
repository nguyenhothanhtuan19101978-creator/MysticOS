/**
 * MysticOS Agent Skill Unified Governance Surface
 *
 * MCK-083.1
 *
 * Canonical read-only governance surface.
 *
 * MUST NOT contain:
 * - execution logic
 * - runtime mutation
 */

export interface AgentSkillUnifiedGovernanceSurface {

    snapshot: {

        skillId: string;

        state:
            | "HEALTHY"
            | "WARNING"
            | "CRITICAL";

        capability: {

            type: string;

            confidence: number;

        };

        governance: {

            level:
                | "LOW"
                | "MEDIUM"
                | "HIGH"
                | "CRITICAL";

            status:
                | "APPROVED"
                | "RESTRICTED"
                | "REVIEW_REQUIRED";

        };

    };

    evidence: {

        intelligenceEvidenceIds: string[];

        governanceEvidenceIds: string[];

    };

}