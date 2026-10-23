/**
 * MysticOS Agent Skill Intelligence Civilization Evidence Surface
 *
 * MCK-083.14.3
 *
 * Provides civilization intelligence evidence representation.
 *
 * MUST NOT contain:
 * - execution logic
 * - authority grant logic
 * - policy mutation
 * - runtime control
 */


export interface AgentSkillIntelligenceCivilizationEvidenceSurface {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Civilization impact evidence
     */
    civilizationImpact: {

        level: string;

        description: string;
    };


    /**
     * Ecosystem alignment evidence
     */
    ecosystemAlignment: {

        aligned: boolean;

        reference: string;
    };


    /**
     * Intelligence value evidence
     */
    intelligenceValue: {

        score: number;

        observation: string;
    };


    /**
     * Governance continuity evidence
     */
    governanceContinuity: {

        maintained: boolean;

        evidenceReference: string;
    };


    /**
     * Observation
     */
    observation: string;


    /**
     * Timestamp
     */
    timestamp: number;
}