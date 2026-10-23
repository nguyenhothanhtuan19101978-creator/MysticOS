/**
 * MysticOS Agent Reasoning Evidence
 *
 * MCK-039.2
 *
 * Defines observable evidence generated
 * from Agent Reasoning boundary.
 *
 * This file MUST NOT contain:
 * - reasoning evaluation logic
 * - correctness judgment logic
 * - decision logic
 * - action logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentReasoningContract
} from "../AgentReasoningContract";



export interface AgentReasoningEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Reasoning contract reference
     */
    readonly reasoning: AgentReasoningContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}