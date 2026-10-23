/**
 * MysticOS Agent Skill Intelligence Civilization Contract
 *
 * MCK-083.14.1
 *
 * Defines civilization-level observation contract
 * for Agent Skill Intelligence.
 *
 * MUST NOT contain:
 * - execution logic
 * - authority grant logic
 * - policy mutation
 * - runtime control
 */


export type CivilizationImpactLevel =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "TRANSFORMATIVE";



export interface AgentSkillIntelligenceCivilizationContract {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Civilization impact visibility
     */
    civilizationImpact: {

        level:
            CivilizationImpactLevel;


        description:
            string;
    };


    /**
     * Ecosystem alignment
     */
    ecosystemAlignment: {

        aligned: boolean;

        reference: string;
    };


    /**
     * Long-term intelligence value
     */
    intelligenceValue: {

        score: number;

        observation: string;
    };


    /**
     * Governance continuity
     */
    governanceContinuity: {

        maintained: boolean;

        evidenceReference: string;
    };


    /**
     * Observation metadata
     */
    metadata: {

        source: string;

        observedAt: number;
    };
}