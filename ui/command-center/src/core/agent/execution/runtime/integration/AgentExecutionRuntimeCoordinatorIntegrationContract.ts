/**
 * MysticOS Agent Execution Runtime Coordinator Integration Contract
 *
 * MCK-088.10
 *
 * Defines integration boundary between
 * Execution Runtime Coordinator capabilities.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - orchestration implementation
 * - mutation logic
 * - governance decision logic
 */

import type {
    AgentExecutionRuntimeCoordinatorContract
} from "../AgentExecutionRuntimeCoordinatorContract";

import type {
    AgentExecutionRuntimeCoordinatorGovernanceAdapter
} from "../governance/AgentExecutionRuntimeCoordinatorGovernanceAdapter";

import type {
    AgentExecutionRuntimeCoordinatorAdapterBoundary
} from "../adapter/AgentExecutionRuntimeCoordinatorAdapterBoundary";

import type {
    AgentExecutionRuntimeCoordinatorIntelligenceContract
} from "../intelligence/AgentExecutionRuntimeCoordinatorIntelligenceContract";


export interface AgentExecutionRuntimeCoordinatorIntegrationContract {

    /**
     * Coordinator reference
     */
    readonly coordinator:
        AgentExecutionRuntimeCoordinatorContract;


    /**
     * Governance integration boundary
     */
    readonly governance:
        AgentExecutionRuntimeCoordinatorGovernanceAdapter;


    /**
     * Runtime adapter integration boundary
     */
    readonly adapter:
        AgentExecutionRuntimeCoordinatorAdapterBoundary;


    /**
     * Intelligence integration boundary
     */
    readonly intelligence:
        AgentExecutionRuntimeCoordinatorIntelligenceContract;


    /**
     * Integration state
     */
    readonly state:
        AgentExecutionRuntimeCoordinatorIntegrationState;
}


export type AgentExecutionRuntimeCoordinatorIntegrationState =
    | "INITIALIZED"
    | "CONNECTED"
    | "ALIGNED"
    | "BLOCKED"