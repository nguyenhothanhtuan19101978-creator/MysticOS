/**
 * MysticOS Agent Skill Intelligence Governance Certification Evidence Surface
 *
 * MCK-083.13.3
 *
 * Provides final certification evidence representation.
 *
 * MUST NOT contain:
 * - execution logic
 * - permission grant logic
 * - policy mutation
 * - runtime control
 */


export interface AgentSkillIntelligenceGovernanceCertificationEvidenceSurface {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Certification status evidence
     */
    status:
        | "CERTIFIED"
        | "CONDITIONAL"
        | "REJECTED";


    /**
     * Governance readiness evidence
     */
    governanceReadiness: number;


    /**
     * Constitutional reference
     */
    constitutionalReference: string;


    /**
     * Evidence validation summary
     */
    evidenceValidation: {

        total: number;

        validated: number;
    };


    /**
     * Certification observation
     */
    observation: string;


    /**
     * Timestamp
     */
    timestamp: number;
}