/**
 * MysticOS Agent Execution Governance Intelligence Adapter
 *
 * MCK-042.3
 *
 * Defines read-only boundary between
 * Agent Execution Governance and Agent Intelligence.
 *
 * This file MUST NOT contain:
 * - authorization logic
 * - execution decision logic
 * - runtime invocation logic
 * - permission granting logic
 * - side-effect logic
 * - mutation logic
 */


import type {
    AgentExecutionGovernanceContract
} from "../AgentExecutionGovernanceContract";

import type {
    AgentExecutionGovernanceEvidence
} from "../evidence/AgentExecutionGovernanceEvidence";



export interface AgentExecutionGovernanceIntelligenceAdapter {


    /**
     * Execution governance source
     * provided to intelligence layer
     */
    readonly executionGovernance: AgentExecutionGovernanceContract;



    /**
     * Governance evidence reference
     */
    readonly evidence: AgentExecutionGovernanceEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}