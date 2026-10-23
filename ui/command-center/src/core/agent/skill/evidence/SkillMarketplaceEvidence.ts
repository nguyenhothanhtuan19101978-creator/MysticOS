/**
 * MysticOS Skill Marketplace Evidence
 *
 * MCK-083.1.3
 *
 * Defines evidence generated from
 * Agent Skill Marketplace operations.
 *
 * MUST NOT contain:
 * - execution logic
 * - runtime mutation
 * - mission control
 */


export type SkillMarketplaceEvidenceType =
    | "SKILL_REGISTERED"
    | "SKILL_DISCOVERED"
    | "SKILL_MATCHED";


export interface SkillMarketplaceEvidence {


    /**
     * Unique evidence identifier
     */
    evidenceId: string;


    /**
     * Evidence classification
     */
    type: SkillMarketplaceEvidenceType;


    /**
     * Related skill identifier
     */
    skillId: string;


    /**
     * Requesting agent if available
     */
    requesterAgentId?: string;


    /**
     * Matching confidence
     */
    confidence?: number;


    /**
     * Timestamp
     */
    timestamp: number;


    /**
     * Additional evidence metadata
     */
    metadata?: Record<string, unknown>;
}