/**
 * MysticOS Agent Skill Intelligence Governance Audit Evidence Surface
 *
 * MCK-083.12.3
 *
 * Provides final audit evidence representation.
 *
 * MUST NOT contain:
 * - execution logic
 * - remediation logic
 * - approval logic
 * - policy mutation
 */


export interface AgentSkillIntelligenceGovernanceAuditEvidenceSurface {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Audit status evidence
     */
    status:
        | "PASSED"
        | "WARNING"
        | "FAILED";


    /**
     * Governance completeness evidence
     */
    governanceCompleteness: number;


    /**
     * Constitutional compliance evidence
     */
    constitutionalReference: string;


    /**
     * Evidence coverage
     */
    evidenceCoverage: {

        total: number;

        covered: number;
    };


    /**
     * Audit observation
     */
    observation: string;


    /**
     * Timestamp
     */
    timestamp: number;
}