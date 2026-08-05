/**
 * MysticOS Agent Skill Intelligence Evidence Surface
 *
 * MCK-083.5.3
 *
 * Provides read-only aggregation
 * of skill intelligence evidence references.
 *
 * MUST NOT contain:
 * - execution logic
 * - runtime mutation
 * - mission control
 */


export interface AgentSkillIntelligenceEvidenceSurface {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Related evidence identifiers
     */
    evidenceIds: string[];


    /**
     * Evidence count
     */
    evidenceCount: number;


    /**
     * Latest evidence timestamp
     */
    latestTimestamp?: number;


    /**
     * Intelligence confidence summary
     */
    confidenceSummary: number;


    /**
     * Surface creation timestamp
     */
    timestamp: number;
}