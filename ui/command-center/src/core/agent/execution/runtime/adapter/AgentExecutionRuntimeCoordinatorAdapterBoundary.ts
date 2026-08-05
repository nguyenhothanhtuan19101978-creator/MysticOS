/**
 * MysticOS Agent Execution Runtime Coordinator Adapter Boundary
 *
 * MCK-088.7
 *
 * Defines adapter boundary between
 * Execution Runtime Coordinator and
 * runtime capability adapters.
 *
 * This boundary MUST NOT contain:
 * - execution logic
 * - adapter implementation
 * - dispatch logic
 * - mutation logic
 */

import type {
    AgentExecutionRuntimeCoordinatorContract
} from "../AgentExecutionRuntimeCoordinatorContract";


export interface AgentExecutionRuntimeCoordinatorAdapterBoundary {

    /**
     * Coordinator reference
     */
    readonly coordinator:
        AgentExecutionRuntimeCoordinatorContract;


    /**
     * Connected adapter identifier
     */
    readonly adapterId: string;


    /**
     * Adapter connection state
     */
    readonly state:
        AgentExecutionRuntimeCoordinatorAdapterState;
}


export type AgentExecutionRuntimeCoordinatorAdapterState =
    | "DISCONNECTED"
    | "CONNECTED"
    | "ALIGNED"
    | "BLOCKED";