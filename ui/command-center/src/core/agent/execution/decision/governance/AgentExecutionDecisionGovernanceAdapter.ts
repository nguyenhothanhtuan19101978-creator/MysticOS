/**
 * MysticOS Agent Execution Decision Governance Adapter
 *
 * MCK-044.3
 *
 * Defines read-only boundary between
 * Agent Execution Decision and Governance Layer.
 *
 * This file MUST NOT contain:
 * - decision generation logic
 * - decision override logic
 * - authorization logic
 * - execution logic
 * - enforcement logic
 * - mutation logic
 */


import type {
    AgentExecutionDecisionContract
} from "../AgentExecutionDecisionContract";

import type {
    AgentExecutionDecisionEvidence
} from "../evidence/AgentExecutionDecisionEvidence";



export interface AgentExecutionDecisionGovernanceAdapter {


    /**
     * Decision source provided
     * to governance layer
     */
    readonly decision: AgentExecutionDecisionContract;



    /**
     * Decision evidence reference
     */
    readonly evidence: AgentExecutionDecisionEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}