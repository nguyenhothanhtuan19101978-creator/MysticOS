/**
 * MysticOS Agent Execution Authorization Intelligence Governance Adapter
 *
 * MCK-053.3
 *
 * Defines read-only boundary between
 * Agent Execution Authorization Intelligence and
 * Governance Layer.
 *
 * This file MUST NOT contain:
 * - authorization grant logic
 * - permission assignment logic
 * - authorization decision logic
 * - execution logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionAuthorizationIntelligenceContract
} from "../AgentExecutionAuthorizationIntelligenceContract";

import type {
    AgentExecutionAuthorizationIntelligenceEvidence
} from "../evidence/AgentExecutionAuthorizationIntelligenceEvidence";



export interface AgentExecutionAuthorizationIntelligenceGovernanceAdapter {


    /**
     * Authorization intelligence source
     * provided to governance layer
     */
    readonly intelligence: AgentExecutionAuthorizationIntelligenceContract;



    /**
     * Authorization intelligence evidence reference
     */
    readonly evidence: AgentExecutionAuthorizationIntelligenceEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}