/**
 * MysticOS Marketplace Governance Gate Contract
 *
 * MCK-083.4.1
 *
 * Defines governance boundary between
 * Skill Marketplace and Governance Layer.
 *
 * MUST NOT contain:
 * - execution logic
 * - mission dispatch
 * - runtime mutation
 */


export type MarketplaceGovernanceDecision =
    | "ALLOWED"
    | "REVIEW_REQUIRED"
    | "DENIED";



export interface MarketplaceGovernanceRequest {


    /**
     * Requested skill identifier
     */
    skillId: string;


    /**
     * Requesting agent
     */
    requesterAgentId?: string;


    /**
     * Capability context
     */
    capabilityContext?: string;


    /**
     * Request metadata
     */
    metadata?: Record<string, unknown>;
}



export interface MarketplaceGovernanceGate {


    /**
     * Unique gate evaluation id
     */
    evaluationId: string;


    /**
     * Governance decision
     */
    decision: MarketplaceGovernanceDecision;


    /**
     * Related skill
     */
    skillId: string;


    /**
     * Reasoning information
     */
    reason: string;


    /**
     * Evidence reference
     */
    evidenceId?: string;


    /**
     * Evaluation timestamp
     */
    timestamp: number;
}