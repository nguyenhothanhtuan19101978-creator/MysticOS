/**
 * MysticOS Agent Execution Runtime Coordinator Contract
 *
 * MCK-088.4
 *
 * Defines the coordination boundary
 * between execution runtime capabilities.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - governance decision logic
 * - authorization logic
 */

import type {
    AgentExecutionGovernanceContract
} from "../AgentExecutionGovernanceContract";


export interface AgentExecutionRuntimeCoordinatorContract {

    /**
     * Unique coordinator identifier
     */
    readonly id: string;


    /**
     * Runtime coordinator state
     */
    readonly state:
        AgentExecutionRuntimeCoordinatorState;


    /**
     * Connected execution governance boundary
     */
    readonly governance:
        AgentExecutionGovernanceContract;


    /**
     * Evidence correlation identifier
     */
    readonly evidenceId: string;
}


export type AgentExecutionRuntimeCoordinatorState =
    | "INITIALIZED"
    | "OBSERVING"
    | "ALIGNED"
    | "BLOCKED";