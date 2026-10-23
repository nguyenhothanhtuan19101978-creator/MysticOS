/**
 * MysticOS Agent Skill Intelligence Unified Consciousness Contract
 *
 * MCK-083.16.1
 *
 * Defines unified observation contract combining:
 * - governance intelligence
 * - civilization intelligence
 * - living world awareness
 *
 * MUST NOT contain:
 * - execution logic
 * - authority grant logic
 * - policy mutation
 * - runtime control
 */


export type UnifiedConsciousnessState =
    | "OBSERVING"
    | "ALIGNED"
    | "INTEGRATED"
    | "EVOLVING";



export interface AgentSkillIntelligenceUnifiedConsciousnessContract {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Unified intelligence state
     */
    consciousnessState: {

        state:
            UnifiedConsciousnessState;


        observation:
            string;
    };


    /**
     * Governance continuity
     */
    governanceContinuity: {

        maintained: boolean;

        reference: string;
    };


    /**
     * Civilization awareness
     */
    civilizationAwareness: {

        active: boolean;

        observation: string;
    };


    /**
     * Living World awareness
     */
    livingWorldAwareness: {

        active: boolean;

        observation: string;
    };


    /**
     * Unified intelligence coherence
     */
    intelligenceCoherence: {

        score: number;

        signal: string;
    };


    /**
     * Observation metadata
     */
    metadata: {

        source: string;

        observedAt: number;
    };
}