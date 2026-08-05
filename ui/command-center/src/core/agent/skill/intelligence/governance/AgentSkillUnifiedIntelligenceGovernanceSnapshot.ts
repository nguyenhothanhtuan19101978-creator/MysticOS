/**
 * MysticOS Agent Skill Unified Intelligence Governance Snapshot
 *
 * MCK-083.8.1
 *
 * Defines unified read-only intelligence
 * and governance representation.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - runtime mutation
 */


export type UnifiedSkillIntelligenceState =
    | "HEALTHY"
    | "DEGRADED"
    | "BLOCKED";



export interface AgentSkillUnifiedIntelligenceGovernanceSnapshot {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Intelligence state
     */
    state:
        UnifiedSkillIntelligenceState;


    /**
     * Capability summary
     */
    capability: {

        type: string;

        confidence: number;
    };


    /**
     * Governance summary
     */
    governance: {

        level:
            | "LOW"
            | "MEDIUM"
            | "HIGH"
            | "CRITICAL";


        status:
            | "APPROVED"
            | "REVIEW_REQUIRED"
            | "RESTRICTED";
    };


    /**
     * Evidence references
     */
    evidenceIds: string[];


    /**
     * Snapshot timestamp
     */
    timestamp: number;
}