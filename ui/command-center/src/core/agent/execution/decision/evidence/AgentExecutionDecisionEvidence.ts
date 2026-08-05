/**
 * MysticOS Agent Execution Decision Evidence
 *
 * MCK-044.2
 *
 * Defines observable evidence generated
 * from Agent Execution Decision boundary.
 *
 * This file MUST NOT contain:
 * - decision generation logic
 * - authorization logic
 * - execution logic
 * - runtime invocation logic
 * - side-effect logic
 * - mutation logic
 */


import type {
    AgentExecutionDecisionContract
} from "../AgentExecutionDecisionContract";



export interface AgentExecutionDecisionEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Decision contract reference
     */
    readonly decision: AgentExecutionDecisionContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}