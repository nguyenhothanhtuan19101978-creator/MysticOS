/**
 * MysticOS Skill Governance Evidence
 *
 * MCK-083.3.3
 *
 * Defines evidence generated from
 * skill governance validation.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval workflow
 * - runtime mutation
 */


export type SkillGovernanceEvidenceType =
    | "GOVERNANCE_VALIDATED"
    | "GOVERNANCE_REJECTED";


export interface SkillGovernanceEvidence {


    /**
     * Unique evidence identifier
     */
    evidenceId: string;


    /**
     * Evidence type
     */
    type: SkillGovernanceEvidenceType;


    /**
     * Related skill identifier
     */
    skillId: string;


    /**
     * Validation result
     */
    valid: boolean;


    /**
     * Governance level
     */
    governanceLevel:
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";


    /**
     * Validation explanation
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