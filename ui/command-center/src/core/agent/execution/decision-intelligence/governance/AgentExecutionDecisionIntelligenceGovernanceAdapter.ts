/**
 * MysticOS Agent Execution Decision Intelligence Governance Adapter
 *
 * MCK-051.3
 *
 * Defines read-only boundary between
 * Agent Execution Decision Intelligence and Governance Layer.
 *
 * This file MUST NOT contain:
 * - decision authority logic
 * - recommendation override logic
 * - execution approval logic
 * - authorization logic
 * - permission escalation logic
 * - mutation logic
 */


import type {
    AgentExecutionDecisionIntelligenceContract
} from "../AgentExecutionDecisionIntelligenceContract";

import type {
    AgentExecutionDecisionIntelligenceEvidence
} from "../evidence/AgentExecutionDecisionIntelligenceEvidence";



export interface AgentExecutionDecisionIntelligenceGovernanceAdapter {


    /**
     * Intelligence source provided
     * to governance layer
     */
    readonly intelligence: AgentExecutionDecisionIntelligenceContract;



    /**
     * Intelligence evidence reference
     */
    readonly evidence: AgentExecutionDecisionIntelligenceEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}