/**
 * MysticOS Agent Execution Authorization Intelligence Constitution Boundary
 *
 * MCK-053.4
 *
 * Defines read-only boundary between
 * Agent Execution Authorization Intelligence and
 * Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - authorization grant logic
 * - permission assignment logic
 * - recommendation override logic
 * - execution logic
 * - runtime invocation logic
 */


import type {
    AgentExecutionAuthorizationIntelligenceContract
} from "../AgentExecutionAuthorizationIntelligenceContract";



export interface AgentExecutionAuthorizationIntelligenceConstitutionBoundary {


    /**
     * Authorization intelligence source observed
     * by Constitution layer
     */
    readonly intelligence: AgentExecutionAuthorizationIntelligenceContract;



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