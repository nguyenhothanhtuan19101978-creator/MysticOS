/**
 * MysticOS Agent Execution Confidence Evidence
 *
 * MCK-050.2
 *
 * Defines observable evidence generated
 * from Agent Execution Confidence boundary.
 *
 * This file MUST NOT contain:
 * - confidence calculation logic
 * - confidence adjustment logic
 * - execution logic
 * - authorization logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionConfidenceContract
} from "../AgentExecutionConfidenceContract";



export interface AgentExecutionConfidenceEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Confidence contract reference
     */
    readonly confidence: AgentExecutionConfidenceContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}