/**
 * MysticOS Agent Execution Decision Constitution Boundary
 *
 * MCK-044.4
 *
 * Defines read-only boundary between
 * Agent Execution Decision and Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - decision override logic
 * - authority granting logic
 * - execution approval logic
 * - runtime invocation logic
 * - side-effect logic
 */


import type {
    AgentExecutionDecisionContract
} from "../AgentExecutionDecisionContract";



export interface AgentExecutionDecisionConstitutionBoundary {


    /**
     * Decision source observed
     * by Constitution layer
     */
    readonly decision: AgentExecutionDecisionContract;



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