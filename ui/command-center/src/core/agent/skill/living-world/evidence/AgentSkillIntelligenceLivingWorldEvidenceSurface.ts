/**
 * MysticOS Agent Skill Intelligence Living World Evidence Surface
 *
 * MCK-083.15.3
 *
 * Provides Living World intelligence evidence representation.
 *
 * MUST NOT contain:
 * - execution logic
 * - authority grant logic
 * - policy mutation
 * - runtime control
 */


export interface AgentSkillIntelligenceLivingWorldEvidenceSurface {


    /**
     * Skill identifier
     */
    skillId: string;


    /**
     * Observation state evidence
     */
    observationState: {

        state: string;

        summary: string;
    };


    /**
     * Ecosystem presence evidence
     */
    ecosystemPresence: {

        detected: boolean;

        reference: string;
    };


    /**
     * Adaptive intelligence evidence
     */
    adaptiveIntelligence: {

        score: number;

        signal: string;
    };


    /**
     * World impact evidence
     */
    worldImpact: {

        visible: boolean;

        description: string;
    };


    /**
     * Continuity evidence
     */
    continuity: {

        maintained: boolean;

        evidenceReference: string;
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