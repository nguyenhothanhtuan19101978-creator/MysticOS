/**
 * MysticOS Agent Execution Confidence Constitution Boundary
 *
 * MCK-050.4
 *
 * Defines read-only boundary between
 * Agent Execution Confidence and Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - confidence evaluation logic
 * - confidence override logic
 * - execution approval logic
 * - authorization granting logic
 * - runtime invocation logic
 */


import type {
    AgentExecutionConfidenceContract
} from "../AgentExecutionConfidenceContract";



export interface AgentExecutionConfidenceConstitutionBoundary {


    /**
     * Confidence source observed
     * by Constitution layer
     */
    readonly confidence: AgentExecutionConfidenceContract;



    /**
     * Constitution reference identifier
     */
    readonly constitutionReference: string;



    /**
     * Boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}