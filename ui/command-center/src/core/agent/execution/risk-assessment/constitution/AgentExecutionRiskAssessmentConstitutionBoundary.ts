/**
 * MysticOS Agent Execution Risk Assessment Constitution Boundary
 *
 * MCK-049.4
 *
 * Defines read-only boundary between
 * Agent Execution Risk Assessment and Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - risk evaluation logic
 * - risk override logic
 * - authorization granting logic
 * - execution logic
 * - runtime invocation logic
 */


import type {
    AgentExecutionRiskAssessmentContract
} from "../AgentExecutionRiskAssessmentContract";



export interface AgentExecutionRiskAssessmentConstitutionBoundary {


    /**
     * Risk assessment source observed
     * by Constitution layer
     */
    readonly assessment: AgentExecutionRiskAssessmentContract;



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