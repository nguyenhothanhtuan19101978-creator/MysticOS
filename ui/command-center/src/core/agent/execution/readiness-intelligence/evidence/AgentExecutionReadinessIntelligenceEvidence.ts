/**
 * MysticOS Agent Execution Readiness Intelligence Evidence
 *
 * MCK-055.2
 *
 * Defines observable evidence generated
 * from Agent Execution Readiness Intelligence.
 *
 * This file MUST NOT contain:
 * - readiness calculation logic
 * - execution logic
 * - authorization grant logic
 * - permission assignment logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionReadinessIntelligenceContract
} from "../AgentExecutionReadinessIntelligenceContract";



export interface AgentExecutionReadinessIntelligenceEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Readiness intelligence reference
     */
    readonly intelligence: AgentExecutionReadinessIntelligenceContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}