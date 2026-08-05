/**
 * MysticOS Agent Planning Execution Intent
 *
 * MCK-088.3
 *
 * Defines immutable execution intent
 * produced from planning runtime.
 *
 * MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - scheduling logic
 * - side effects
 */


export interface AgentPlanningExecutionIntent {


    /**
     * Unique intent identifier
     */
    intentId: string;


    /**
     * Related execution identifier
     */
    executionId: string;


    /**
     * Related runtime identifier
     */
    runtimeId: string;


    /**
     * Requested objective
     */
    objective: string;


    /**
     * Requested execution step count
     */
    stepCount: number;


    /**
     * Confidence snapshot
     */
    confidence: number;


    /**
     * Intent creation timestamp
     */
    createdAt: number;

}