/**
 * MysticOS Agent Execution Constraint Constitution Boundary
 *
 * MCK-048.4
 *
 * Defines read-only boundary between
 * Agent Execution Constraint and Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - constraint enforcement logic
 * - authorization granting logic
 * - execution logic
 * - runtime invocation logic
 * - side-effect logic
 */


import type {
    AgentExecutionConstraintContract
} from "../AgentExecutionConstraintContract";



export interface AgentExecutionConstraintConstitutionBoundary {


    /**
     * Constraint source observed
     * by Constitution layer
     */
    readonly constraint: AgentExecutionConstraintContract;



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