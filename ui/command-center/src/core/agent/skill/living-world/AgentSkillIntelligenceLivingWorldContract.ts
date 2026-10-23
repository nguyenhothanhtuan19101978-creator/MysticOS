/**
 * MysticOS Agent Skill Intelligence Living World Contract
 *
 * MCK-083.15.1
 *
 * Defines Living World observation contract
 * for Agent Skill Intelligence.
 *
 * MUST NOT contain:
 * - execution logic
 * - authority grant logic
 * - policy mutation
 * - runtime control
 */


export type LivingWorldImpactState =
    | "OBSERVED"
    | "ALIGNED"
    | "EVOLVING"
    | "TRANSFORMATIVE";



export interface AgentSkillIntelligenceLivingWorldContract {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Living World observation state
     */
    observationState: {

        state:
            LivingWorldImpactState;


        summary:
            string;
    };


    /**
     * Ecosystem presence
     */
    ecosystemPresence: {

        detected: boolean;

        reference: string;
    };


    /**
     * Adaptive intelligence signal
     */
    adaptiveIntelligence: {

        score: number;

        signal: string;
    };


    /**
     * World impact visibility
     */
    worldImpact: {

        visible: boolean;

        description: string;
    };


    /**
     * Continuity metadata
     */
    continuity: {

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