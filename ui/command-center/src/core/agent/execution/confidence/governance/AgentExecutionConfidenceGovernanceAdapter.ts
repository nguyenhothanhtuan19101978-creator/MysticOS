/**
 * MysticOS Agent Execution Confidence Governance Adapter
 *
 * MCK-050.3
 *
 * Defines read-only boundary between
 * Agent Execution Confidence and Governance Layer.
 *
 * This file MUST NOT contain:
 * - confidence calculation logic
 * - confidence override logic
 * - execution approval logic
 * - authorization logic
 * - permission escalation logic
 * - mutation logic
 */


import type {
    AgentExecutionConfidenceContract
} from "../AgentExecutionConfidenceContract";

import type {
    AgentExecutionConfidenceEvidence
} from "../evidence/AgentExecutionConfidenceEvidence";



export interface AgentExecutionConfidenceGovernanceAdapter {


    /**
     * Confidence source provided
     * to governance layer
     */
    readonly confidence: AgentExecutionConfidenceContract;



    /**
     * Confidence evidence reference
     */
    readonly evidence: AgentExecutionConfidenceEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}