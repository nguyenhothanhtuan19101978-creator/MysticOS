/**
 * MysticOS Agent Reasoning Intelligence Adapter
 *
 * MCK-039.3
 *
 * Defines read-only boundary between
 * Agent Reasoning and Agent Intelligence.
 *
 * This file MUST NOT contain:
 * - reasoning execution logic
 * - inference logic
 * - decision logic
 * - planning logic
 * - action logic
 * - mutation logic
 */


import type {
    AgentReasoningContract
} from "../AgentReasoningContract";

import type {
    AgentReasoningEvidence
} from "../evidence/AgentReasoningEvidence";



export interface AgentReasoningIntelligenceAdapter {


    /**
     * Reasoning source provided
     * to intelligence layer
     */
    readonly reasoning: AgentReasoningContract;



    /**
     * Reasoning evidence reference
     */
    readonly evidence: AgentReasoningEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}