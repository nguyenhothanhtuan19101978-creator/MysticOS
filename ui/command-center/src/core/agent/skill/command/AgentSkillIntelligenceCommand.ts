/**
 * MysticOS Agent Skill Intelligence Command Contract
 *
 * MCK-083.6.1
 *
 * Defines read-only commands
 * for Agent Skill Intelligence access.
 *
 * MUST NOT contain:
 * - execution logic
 * - runtime mutation
 * - mission control
 */


export type AgentSkillIntelligenceCommandType =
    | "GET_SKILL_STATUS"
    | "GET_SKILL_CAPABILITY"
    | "GET_SKILL_GOVERNANCE"
    | "GET_SKILL_EVIDENCE";



export interface AgentSkillIntelligenceCommand {


    /**
     * Command identifier
     */
    commandId: string;


    /**
     * Command type
     */
    type: AgentSkillIntelligenceCommandType;


    /**
     * Target skill identifier
     */
    skillId: string;


    /**
     * Request timestamp
     */
    timestamp: number;


    /**
     * Optional query metadata
     */
    metadata?: Record<string, unknown>;
}



export interface AgentSkillIntelligenceCommandResponse {


    /**
     * Command reference
     */
    commandId: string;


    /**
     * Execution status
     */
    status:
        | "SUCCESS"
        | "NOT_FOUND";


    /**
     * Returned intelligence payload
     */
    data?: unknown;


    /**
     * Evidence references
     */
    evidenceIds?: string[];


    /**
     * Response timestamp
     */
    timestamp: number;
}