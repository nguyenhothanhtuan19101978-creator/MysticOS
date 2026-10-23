/**
 * MysticOS Agent Skill Intelligence Unified Consciousness Evidence Surface
 *
 * MCK-083.16.3
 *
 * Provides unified intelligence evidence representation.
 *
 * MUST NOT contain:
 * - execution logic
 * - authority grant logic
 * - policy mutation
 * - runtime control
 */


export interface AgentSkillIntelligenceUnifiedConsciousnessEvidenceSurface {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Unified consciousness state evidence
     */
    consciousnessState: {

        state: string;

        observation: string;
    };


    /**
     * Governance continuity evidence
     */
    governanceContinuity: {

        maintained: boolean;

        reference: string;
    };


    /**
     * Civilization awareness evidence
     */
    civilizationAwareness: {

        active: boolean;

        observation: string;
    };


    /**
     * Living World awareness evidence
     */
    livingWorldAwareness: {

        active: boolean;

        observation: string;
    };


    /**
     * Intelligence coherence evidence
     */
    intelligenceCoherence: {

        score: number;

        signal: string;
    };


    /**
     * Observation trace
     */
    observation: string;


    /**
     * Timestamp
     */
    timestamp: number;
}