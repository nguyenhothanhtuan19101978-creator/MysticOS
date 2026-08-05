/**
 * MysticOS Agent Execution Readiness Constitution Boundary
 *
 * MCK-046.4
 *
 * Defines read-only boundary between
 * Agent Execution Readiness and Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - readiness approval logic
 * - authorization granting logic
 * - execution logic
 * - runtime invocation logic
 * - side-effect logic
 */


import type {
    AgentExecutionReadinessContract
} from "../AgentExecutionReadinessContract";



export interface AgentExecutionReadinessConstitutionBoundary {


    /**
     * Readiness source observed
     * by Constitution layer
     */
    readonly readiness: AgentExecutionReadinessContract;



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