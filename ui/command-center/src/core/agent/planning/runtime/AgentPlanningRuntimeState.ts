/**
 * MysticOS Agent Planning Runtime State
 *
 * MCK-087.2
 *
 * Defines immutable runtime state representation
 * for Agent Planning lifecycle.
 *
 * MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - transition logic
 * - governance logic
 */


export type AgentPlanningRuntimeLifecycle =
    | "INITIALIZED"
    | "OBSERVING"
    | "PLANNING"
    | "WAITING_GOVERNANCE"
    | "APPROVED"
    | "REJECTED"
    | "COMPLETED"
    | "FAILED";


export interface AgentPlanningRuntimeState {


    /**
     * Runtime identifier
     */
    runtimeId: string;


    /**
     * Current lifecycle state
     */
    lifecycle: AgentPlanningRuntimeLifecycle;


    /**
     * Confidence score
     */
    confidence: number;


    /**
     * Read-only observation timestamp
     */
    observedAt: number;

}