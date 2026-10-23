/**
 * MysticOS Agent Execution Risk Assessment Evidence
 *
 * MCK-049.2
 *
 * Defines observable evidence generated
 * from Agent Execution Risk Assessment boundary.
 *
 * This file MUST NOT contain:
 * - risk calculation logic
 * - risk mitigation logic
 * - execution logic
 * - authorization logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionRiskAssessmentContract
} from "../AgentExecutionRiskAssessmentContract";



export interface AgentExecutionRiskAssessmentEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Risk assessment contract reference
     */
    readonly assessment: AgentExecutionRiskAssessmentContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}