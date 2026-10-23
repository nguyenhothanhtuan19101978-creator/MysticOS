/**
 * MysticOS Agent Planning Execution Contract
 *
 * MCK-088.1
 *
 * Defines the boundary contract between
 * Agent Planning Runtime and Execution Layer.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - scheduling logic
 * - side effects
 * - governance decisions
 */


/**
 * Execution lifecycle intent
 */
export type AgentPlanningExecutionIntentState =
    | "REQUESTED"
    | "AUTHORIZED"
    | "BLOCKED"
    | "COMPLETED";


/**
 * Agent Planning Execution Contract
 *
 * Immutable execution request boundary.
 */
export interface AgentPlanningExecutionContract {


    /**
     * Unique execution identifier
     */
    executionId: string;


    /**
     * Related runtime planning identifier
     */
    runtimeId: string;


    /**
     * Related planning contract identifier
     */
    planningContractId: string;


    /**
     * Execution intent state
     */
    state: AgentPlanningExecutionIntentState;


    /**
     * Objective to execute
     */
    objective: string;


    /**
     * Number of planned execution steps
     */
    stepCount: number;


    /**
     * Confidence snapshot
     */
    confidence: number;


    /**
     * Creation timestamp
     */
    createdAt: number;

}