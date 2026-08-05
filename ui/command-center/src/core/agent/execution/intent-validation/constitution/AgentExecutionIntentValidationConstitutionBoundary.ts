/**
 * MysticOS Agent Execution Intent Validation Constitution Boundary
 *
 * MCK-047.4
 *
 * Defines read-only boundary between
 * Agent Execution Intent Validation and Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - intent approval logic
 * - authorization granting logic
 * - execution logic
 * - runtime invocation logic
 * - side-effect logic
 */


import type {
    AgentExecutionIntentValidationContract
} from "../AgentExecutionIntentValidationContract";



export interface AgentExecutionIntentValidationConstitutionBoundary {


    /**
     * Intent validation source observed
     * by Constitution layer
     */
    readonly validation: AgentExecutionIntentValidationContract;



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