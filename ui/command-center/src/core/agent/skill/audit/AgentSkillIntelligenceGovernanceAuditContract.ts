/**
 * MysticOS Agent Skill Intelligence Governance Audit Contract
 *
 * MCK-083.12.1
 *
 * Defines final audit observation contract
 * for Agent Skill Intelligence governance.
 *
 * MUST NOT contain:
 * - execution logic
 * - remediation logic
 * - approval logic
 * - policy mutation
 * - runtime control
 */


export type GovernanceAuditStatus =
    | "PASSED"
    | "WARNING"
    | "FAILED";



export interface AgentSkillIntelligenceGovernanceAuditContract {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Overall audit status
     */
    status:
        GovernanceAuditStatus;


    /**
     * Governance completeness score
     */
    governanceCompleteness: number;


    /**
     * Constitutional compliance
     */
    constitutionalCompliance: {

        aligned: boolean;

        reference: string;
    };


    /**
     * Evidence coverage
     */
    evidenceCoverage: {

        totalEvidence: number;

        covered: number;
    };


    /**
     * Observation result
     */
    observation: {

        summary: string;

        generatedAt: number;
    };
}