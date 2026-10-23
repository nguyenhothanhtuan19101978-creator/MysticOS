/**
 * MysticOS Agent Execution Authorization Boundary Constitution Boundary
 *
 * MCK-054.4
 *
 * Defines read-only boundary between
 * Agent Execution Authorization Boundary and
 * Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - authorization grant logic
 * - permission assignment logic
 * - execution logic
 * - runtime invocation logic
 * - privilege escalation logic
 */


import type {
    AgentExecutionAuthorizationBoundaryContract
} from "../AgentExecutionAuthorizationBoundaryContract";



export interface AgentExecutionAuthorizationBoundaryConstitutionBoundary {


    /**
     * Authorization boundary source
     * observed by Constitution layer
     */
    readonly boundary: AgentExecutionAuthorizationBoundaryContract;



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