/**
 * MysticOS Agent Skill Intelligence Command Center Final Contract
 *
 * MCK-083.11.1
 *
 * Defines final read-only command center
 * observation contract for Agent Skill Intelligence.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - policy mutation
 * - runtime control
 */


export type CommandCenterObservationState =
    | "HEALTHY"
    | "DEGRADED"
    | "BLOCKED";



export interface AgentSkillIntelligenceCommandCenterFinalContract {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Command Center observation state
     */
    state:
        CommandCenterObservationState;


    /**
     * Intelligence visibility
     */
    intelligence: {

        capabilityType: string;

        confidence: number;
    };


    /**
     * Governance visibility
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
     * Constitutional visibility
     */
    constitution: {

        alignment:
            | "ALIGNED"
            | "WARNING"
            | "VIOLATION";


        reference: string;
    };


    /**
     * Evidence references
     */
    evidenceIds: string[];


    /**
     * Observation metadata
     */
    metadata: {

        source: string;

        generatedAt: number;
    };
}