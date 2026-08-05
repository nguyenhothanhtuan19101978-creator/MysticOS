/**
 * MysticOS Agent Skill Unified Governance Evidence Surface
 *
 * MCK-083.8.3
 *
 * Defines unified evidence view
 * for skill intelligence governance.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - runtime mutation
 */


export interface AgentSkillUnifiedGovernanceEvidenceSurface {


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
     * Total evidence count
     */
    totalEvidenceCount: number;


    /**
     * Evidence confidence summary
     */
    confidence: number;


    /**
     * Creation timestamp
     */
    timestamp: number;
}