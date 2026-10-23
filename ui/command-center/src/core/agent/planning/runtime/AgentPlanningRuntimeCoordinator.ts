/**
 * MysticOS Agent Planning Runtime Coordinator Contract
 *
 * MCK-087.3
 *
 * Defines coordination boundary for
 * Agent Planning Runtime components.
 *
 * MUST NOT contain:
 * - execution logic
 * - state mutation
 * - scheduling
 * - governance decisions
 */


import type {
    AgentPlanningRuntimeContract
} from "./AgentPlanningRuntimeContract";


import type {
    AgentPlanningRuntimeState
} from "./AgentPlanningRuntimeState";


export interface AgentPlanningRuntimeCoordinator {


    /**
     * Register runtime planning context
     */
    register(
        runtime: AgentPlanningRuntimeContract
    ): AgentPlanningRuntimeState;


    /**
     * Observe runtime state
     */
    observe(
        runtimeId: string
    ): AgentPlanningRuntimeState | undefined;


    /**
     * Produce runtime evidence snapshot
     */
    snapshot(
        runtimeId: string
    ): AgentPlanningRuntimeState | undefined;

}