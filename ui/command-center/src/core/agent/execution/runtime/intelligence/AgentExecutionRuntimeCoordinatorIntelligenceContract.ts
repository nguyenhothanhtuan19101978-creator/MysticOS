/**
 * MysticOS Agent Execution Runtime Coordinator Intelligence Contract
 *
 * MCK-088.8
 *
 * Defines intelligence observation boundary
 * for Execution Runtime Coordinator.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - planning logic
 * - governance authority logic
 * - mutation logic
 */

import type {
    AgentExecutionRuntimeCoordinatorContract
} from "../AgentExecutionRuntimeCoordinatorContract";


export interface AgentExecutionRuntimeCoordinatorIntelligenceContract {

    /**
     * Coordinator reference
     */
    readonly coordinator:
        AgentExecutionRuntimeCoordinatorContract;


    /**
     * Intelligence observation identifier
     */
    readonly observationId: string;


    /**
     * Runtime confidence level
     */
    readonly confidence:
        AgentExecutionRuntimeCoordinatorIntelligenceConfidence;


    /**
     * Intelligence observation state
     */
    readonly state:
        AgentExecutionRuntimeCoordinatorIntelligenceState;
}


export type AgentExecutionRuntimeCoordinatorIntelligenceConfidence =
    | "LOW"
    | "MEDIUM"
    | "HIGH";


export type AgentExecutionRuntimeCoordinatorIntelligenceState =
    | "OBSERVING"
    | "ANALYZED"
    | "ALIGNED"
    | "BLOCKED";