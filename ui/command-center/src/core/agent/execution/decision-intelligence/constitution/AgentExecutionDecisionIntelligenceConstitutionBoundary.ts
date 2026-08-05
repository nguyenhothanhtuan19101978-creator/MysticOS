/**
 * MysticOS Agent Execution Decision Intelligence Constitution Boundary
 *
 * MCK-051.4
 *
 * Defines read-only boundary between
 * Agent Execution Decision Intelligence and Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - decision authority logic
 * - recommendation override logic
 * - execution approval logic
 * - authorization granting logic
 * - runtime invocation logic
 */


import type {
    AgentExecutionDecisionIntelligenceContract
} from "../AgentExecutionDecisionIntelligenceContract";



export interface AgentExecutionDecisionIntelligenceConstitutionBoundary {


    /**
     * Intelligence source observed
     * by Constitution layer
     */
    readonly intelligence: AgentExecutionDecisionIntelligenceContract;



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