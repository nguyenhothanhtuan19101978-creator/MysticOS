/**
 * MysticOS Marketplace Governance Evidence
 *
 * MCK-083.4.3
 *
 * Defines evidence generated from
 * marketplace governance decisions.
 *
 * MUST NOT contain:
 * - execution logic
 * - mission dispatch
 * - runtime mutation
 */


export type MarketplaceGovernanceEvidenceType =
    | "ACCESS_ALLOWED"
    | "ACCESS_REVIEW_REQUIRED"
    | "ACCESS_DENIED";



export interface MarketplaceGovernanceEvidence {


    /**
     * Unique evidence identifier
     */
    evidenceId: string;


    /**
     * Evidence classification
     */
    type: MarketplaceGovernanceEvidenceType;


    /**
     * Governance evaluation identifier
     */
    evaluationId: string;


    /**
     * Related skill identifier
     */
    skillId: string;


    /**
     * Governance decision
     */
    decision:
        | "ALLOWED"
        | "REVIEW_REQUIRED"
        | "DENIED";


    /**
     * Explanation
     */
    reason: string;


    /**
     * Timestamp
     */
    timestamp: number;


    /**
     * Additional metadata
     */
    metadata?: Record<string, unknown>;
}