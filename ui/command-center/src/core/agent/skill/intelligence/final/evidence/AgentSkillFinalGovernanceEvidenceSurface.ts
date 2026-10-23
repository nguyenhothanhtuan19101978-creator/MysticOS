/**
 * MysticOS Agent Skill Final Governance Evidence Surface
 *
 * MCK-083.10.3
 *
 * Final evidence representation for
 * Agent Skill Intelligence Governance.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - policy mutation
 * - runtime control
 */


export interface AgentSkillFinalGovernanceEvidenceSurface {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Intelligence evidence references
     */
    intelligenceEvidenceIds: string[];


    /**
     * Governance evidence references
     */
    governanceEvidenceIds: string[];


    /**
     * Constitutional evidence references
     */
    constitutionalEvidenceIds: string[];


    /**
     * Total evidence count
     */
    totalEvidenceCount: number;


    /**
     * Evidence confidence
     */
    confidence: number;


    /**
     * Creation timestamp
     */
    timestamp: number;
}