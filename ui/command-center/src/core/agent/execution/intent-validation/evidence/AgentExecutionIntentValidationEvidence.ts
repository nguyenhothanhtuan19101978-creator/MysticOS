/**
 * MysticOS Agent Execution Intent Validation Evidence
 *
 * MCK-047.2
 *
 * Defines observable evidence generated
 * from Agent Execution Intent Validation boundary.
 *
 * This file MUST NOT contain:
 * - validation logic
 * - intent transformation logic
 * - execution logic
 * - authorization logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionIntentValidationContract
} from "../AgentExecutionIntentValidationContract";



export interface AgentExecutionIntentValidationEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Intent validation contract reference
     */
    readonly validation: AgentExecutionIntentValidationContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}