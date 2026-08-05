/**
 * MysticOS Agent Skill Intelligence Governance Certification Contract
 *
 * MCK-083.13.1
 *
 * Defines final certification observation contract
 * for Agent Skill Intelligence governance.
 *
 * MUST NOT contain:
 * - execution logic
 * - permission grant logic
 * - policy mutation
 * - runtime control
 */


export type GovernanceCertificationStatus =
    | "CERTIFIED"
    | "CONDITIONAL"
    | "REJECTED";



export interface AgentSkillIntelligenceGovernanceCertificationContract {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Certification status
     */
    status:
        GovernanceCertificationStatus;


    /**
     * Governance readiness score
     */
    governanceReadiness: number;


    /**
     * Constitutional alignment
     */
    constitutionalAlignment: {

        aligned: boolean;

        reference: string;
    };


    /**
     * Evidence validation summary
     */
    evidenceValidation: {

        totalEvidence: number;

        validatedEvidence: number;
    };


    /**
     * Certification metadata
     */
    metadata: {

        issuer: string;

        issuedAt: number;
    };
}