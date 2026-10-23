/**
 * MysticOS Agent Execution Readiness Evidence
 *
 * MCK-046.2
 *
 * Defines observable evidence generated
 * from Agent Execution Readiness boundary.
 *
 * This file MUST NOT contain:
 * - readiness evaluation logic
 * - execution logic
 * - authorization logic
 * - runtime invocation logic
 * - side-effect logic
 * - mutation logic
 */


import type {
    AgentExecutionReadinessContract
} from "../AgentExecutionReadinessContract";



export interface AgentExecutionReadinessEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Readiness contract reference
     */
    readonly readiness: AgentExecutionReadinessContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}