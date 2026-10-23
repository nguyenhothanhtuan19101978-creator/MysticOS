/**
 * MysticOS Agent Skill Intelligence Snapshot
 *
 * MCK-083.5.1
 *
 * Defines read-only intelligence
 * representation of an Agent Skill.
 *
 * MUST NOT contain:
 * - execution logic
 * - runtime mutation
 * - mission control
 */


export type AgentSkillIntelligenceState =
    | "AVAILABLE"
    | "DEGRADED"
    | "UNAVAILABLE";



export interface AgentSkillIntelligenceSnapshot {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Provider agent
     */
    providerAgentId: string;


    /**
     * Current intelligence state
     */
    state: AgentSkillIntelligenceState;


    /**
     * Capability classification
     */
    capabilityType: string;


    /**
     * Confidence score
     */
    confidence: number;


    /**
     * Governance state
     */
    governance: {

        level:
            | "LOW"
            | "MEDIUM"
            | "HIGH"
            | "CRITICAL";


        requiresApproval: boolean;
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