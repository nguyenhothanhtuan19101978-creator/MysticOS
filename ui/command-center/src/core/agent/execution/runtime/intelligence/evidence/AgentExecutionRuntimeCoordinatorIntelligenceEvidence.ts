/**
 * MysticOS Agent Execution Runtime Coordinator Intelligence Evidence
 *
 * MCK-088.9
 *
 * Defines evidence generated from
 * Execution Runtime Coordinator Intelligence.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - reasoning execution
 * - decision logic
 * - mutation logic
 */

import type {
    AgentExecutionRuntimeCoordinatorIntelligenceContract
} from "../AgentExecutionRuntimeCoordinatorIntelligenceContract";


export interface AgentExecutionRuntimeCoordinatorIntelligenceEvidence {

    /**
     * Unique evidence identifier
     */
    readonly id: string;


    /**
     * Intelligence reference
     */
    readonly intelligence:
        AgentExecutionRuntimeCoordinatorIntelligenceContract;


    /**
     * Observation evidence state
     */
    readonly observation:
        AgentExecutionRuntimeCoordinatorIntelligenceEvidenceState;


    /**
     * Confidence trace
     */
    readonly confidence:
        string;


    /**
     * Evidence timestamp
     */
    readonly createdAt: string;
}


export type AgentExecutionRuntimeCoordinatorIntelligenceEvidenceState =
    | "CREATED"
    | "OBSERVED"
    | "ALIGNED"
    | "BLOCKED";