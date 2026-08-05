/**
 * MysticOS Agent Execution Runtime Coordinator Evidence
 *
 * MCK-088.5
 *
 * Defines evidence produced by the
 * Execution Runtime Coordinator boundary.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - governance decision logic
 * - authorization logic
 */

import type {
    AgentExecutionRuntimeCoordinatorContract
} from "../AgentExecutionRuntimeCoordinatorContract";


export interface AgentExecutionRuntimeCoordinatorEvidence {

    /**
     * Unique evidence identifier
     */
    readonly id: string;


    /**
     * Coordinator reference
     */
    readonly coordinator:
        AgentExecutionRuntimeCoordinatorContract;


    /**
     * Evidence observation state
     */
    readonly observation:
        AgentExecutionRuntimeCoordinatorEvidenceObservation;


    /**
     * Evidence creation timestamp
     */
    readonly createdAt: string;
}


export type AgentExecutionRuntimeCoordinatorEvidenceObservation =
    | "CREATED"
    | "OBSERVED"
    | "ALIGNED"
    | "BLOCKED";