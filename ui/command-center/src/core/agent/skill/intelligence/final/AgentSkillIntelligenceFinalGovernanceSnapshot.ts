/**
 * MysticOS Agent Skill Intelligence Final Governance Snapshot
 *
 * MCK-083.10.1
 *
 * Final unified observation contract combining:
 * - Skill Intelligence
 * - Governance Intelligence
 * - Constitutional Alignment
 * - Evidence Chain
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - policy mutation
 * - runtime control
 */


export type FinalGovernanceHealthState =
    | "HEALTHY"
    | "DEGRADED"
    | "BLOCKED";



export interface AgentSkillIntelligenceFinalGovernanceSnapshot {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Overall governance health
     */
    health:
        FinalGovernanceHealthState;


    /**
     * Intelligence summary
     */
    intelligence: {

        capabilityType: string;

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
     * Constitutional alignment
     */
    constitution: {

        alignment:
            | "ALIGNED"
            | "WARNING"
            | "VIOLATION";


        reference: string;
    };


    /**
     * Complete evidence chain
     */
    evidenceIds: string[];


    /**
     * Snapshot timestamp
     */
    timestamp: number;
}