/**
 * MysticOS Agent Skill Governance Command Contract
 *
 * MCK-083.7.1
 *
 * Defines read-only governance queries
 * for Agent Skill governance intelligence.
 *
 * MUST NOT contain:
 * - approval execution
 * - policy mutation
 * - runtime control
 */


export type AgentSkillGovernanceCommandType =
    | "GET_GOVERNANCE_STATUS"
    | "GET_GOVERNANCE_RISK"
    | "GET_GOVERNANCE_EVIDENCE";



export interface AgentSkillGovernanceCommand {


    /**
     * Command identifier
     */
    commandId: string;


    /**
     * Command type
     */
    type:
        AgentSkillGovernanceCommandType;


    /**
     * Target skill identifier
     */
    skillId: string;


    /**
     * Request timestamp
     */
    timestamp: number;


    /**
     * Optional metadata
     */
    metadata?: Record<string, unknown>;
}



export interface AgentSkillGovernanceCommandResponse {


    /**
     * Command reference
     */
    commandId: string;


    /**
     * Query result state
     */
    status:
        | "SUCCESS"
        | "NOT_FOUND";


    /**
     * Governance payload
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