/**
 * MysticOS Agent Reasoning Governance Boundary
 *
 * MCK-039.4
 *
 * Defines read-only boundary between
 * Agent Reasoning and Agent Governance.
 *
 * This file MUST NOT contain:
 * - policy evaluation logic
 * - governance decision logic
 * - authority granting logic
 * - enforcement logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentReasoningContract
} from "../AgentReasoningContract";



export interface AgentReasoningGovernanceBoundary {


    /**
     * Reasoning source observed
     * by governance layer
     */
    readonly reasoning: AgentReasoningContract;



    /**
     * Governance boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}