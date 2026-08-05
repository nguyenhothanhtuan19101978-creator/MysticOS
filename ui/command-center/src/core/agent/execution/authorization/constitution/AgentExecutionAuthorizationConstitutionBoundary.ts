/**
 * MysticOS Agent Execution Authorization Constitution Boundary
 *
 * MCK-045.4
 *
 * Defines read-only boundary between
 * Agent Execution Authorization and Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - authorization granting logic
 * - permission escalation logic
 * - execution approval logic
 * - runtime invocation logic
 * - side-effect logic
 */


import type {
    AgentExecutionAuthorizationContract
} from "../AgentExecutionAuthorizationContract";



export interface AgentExecutionAuthorizationConstitutionBoundary {


    /**
     * Authorization source observed
     * by Constitution layer
     */
    readonly authorization: AgentExecutionAuthorizationContract;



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