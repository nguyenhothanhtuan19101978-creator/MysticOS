/**
 * MysticOS Agent Planning Execution Evidence
 *
 * MCK-088.2
 *
 * Defines immutable evidence generated
 * from execution boundary.
 *
 * MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - side effects
 * - governance decisions
 */


/**
 * Agent Planning Execution Evidence
 */
export interface AgentPlanningExecutionEvidence {


    /**
     * Unique evidence identifier
     */
    id: string;


    /**
     * Related execution identifier
     */
    executionId: string;


    /**
     * Related runtime identifier
     */
    runtimeId: string;


    /**
     * Related planning contract identifier
     */
    planningContractId: string;


    /**
     * Execution objective snapshot
     */
    objective: string;


    /**
     * Number of execution steps
     */
    stepCount: number;


    /**
     * Confidence snapshot
     */
    confidence: number;


    /**
     * Evidence creation timestamp
     */
    createdAt: number;

}