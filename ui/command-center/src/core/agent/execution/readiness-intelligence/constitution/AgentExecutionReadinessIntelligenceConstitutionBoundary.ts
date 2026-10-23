/**
 * MysticOS Agent Execution Readiness Intelligence Constitution Boundary
 *
 * MCK-055.4
 *
 * Defines read-only boundary between
 * Agent Execution Readiness Intelligence and
 * Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - execution logic
 * - authorization grant logic
 * - permission assignment logic
 * - runtime invocation logic
 * - readiness override logic
 */


import type {
    AgentExecutionReadinessIntelligenceContract
} from "../AgentExecutionReadinessIntelligenceContract";



export interface AgentExecutionReadinessIntelligenceConstitutionBoundary {


    /**
     * Readiness intelligence source
     * observed by Constitution layer
     */
    readonly intelligence: AgentExecutionReadinessIntelligenceContract;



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