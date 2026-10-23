/**
 * MysticOS Agent Planning Evidence
 *
 * MCK-086.2
 *
 * Evidence generated from
 * Agent Planning Contract.
 *
 * Rules:
 * - MUST be immutable observation
 * - MUST NOT execute plans
 * - MUST NOT mutate runtime state
 */


export interface AgentPlanningEvidence {


    /**
     * Unique evidence identifier
     */
    id: string;


    /**
     * Related planning contract
     */
    planningContractId: string;


    /**
     * Source reasoning evidence
     */
    reasoningEvidenceId: string;


    /**
     * Planned objective
     */
    objective: string;


    /**
     * Number of generated steps
     */
    stepCount: number;


    /**
     * Planning confidence snapshot
     */
    confidence: number;


    /**
     * Evidence timestamp
     */
    createdAt: number;

}