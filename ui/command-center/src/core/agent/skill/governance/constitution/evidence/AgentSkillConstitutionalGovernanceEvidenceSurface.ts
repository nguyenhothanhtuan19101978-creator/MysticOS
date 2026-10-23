/**
 * MysticOS Agent Skill Constitutional Governance Evidence Surface
 *
 * MCK-083.9.3
 *
 * Provides read-only evidence representation
 * for constitutional governance validation.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - policy mutation
 */


export interface AgentSkillConstitutionalGovernanceEvidenceSurface {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Constitutional alignment state
     */
    alignment:
        | "ALIGNED"
        | "WARNING"
        | "VIOLATION";


    /**
     * Validation result
     */
    valid: boolean;


    /**
     * Evidence references
     */
    evidenceIds: string[];


    /**
     * Constitution reference
     */
    constitutionReference: string;


    /**
     * Creation timestamp
     */
    timestamp: number;
}