/**
 * MysticOS Agent Execution Governance Decision Adapter
 *
 * MCK-052.4
 *
 * Defines read-only boundary between
 * Agent Execution Governance Decision and
 * Governance Runtime Observation Layer.
 *
 * This file MUST NOT contain:
 * - decision generation logic
 * - decision override logic
 * - authorization logic
 * - execution logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionGovernanceDecisionContract
} from "../AgentExecutionGovernanceDecisionContract";

import type {
    AgentExecutionGovernanceDecisionEvidence
} from "../evidence/AgentExecutionGovernanceDecisionEvidence";



export interface AgentExecutionGovernanceDecisionAdapter {


    /**
     * Governance decision source
     */
    readonly decision: AgentExecutionGovernanceDecisionContract;



    /**
     * Decision evidence reference
     */
    readonly evidence: AgentExecutionGovernanceDecisionEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}