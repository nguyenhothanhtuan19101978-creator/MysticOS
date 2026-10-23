/**
 * MysticOS Agent Execution Runtime Coordinator Integration Evidence
 *
 * MCK-088.11
 *
 * Defines evidence generated from
 * Execution Runtime Coordinator Integration boundary.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - orchestration implementation
 * - decision authority logic
 * - mutation logic
 */

import type {
    AgentExecutionRuntimeCoordinatorIntegrationContract
} from "../AgentExecutionRuntimeCoordinatorIntegrationContract";


export interface AgentExecutionRuntimeCoordinatorIntegrationEvidence {

    /**
     * Unique evidence identifier
     */
    readonly id: string;


    /**
     * Integration reference
     */
    readonly integration:
        AgentExecutionRuntimeCoordinatorIntegrationContract;


    /**
     * Integration observation state
     */
    readonly observation:
        AgentExecutionRuntimeCoordinatorIntegrationEvidenceState;


    /**
     * Evidence metadata timestamp
     */
    readonly createdAt: string;
}


export type AgentExecutionRuntimeCoordinatorIntegrationEvidenceState =
    | "CREATED"
    | "OBSERVED"
    | "ALIGNED"
    | "BLOCKED";