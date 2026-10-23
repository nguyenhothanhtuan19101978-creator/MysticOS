/**
 * MysticOS Agent Execution Authorization Governance Adapter
 *
 * MCK-045.3
 *
 * Defines read-only boundary between
 * Agent Execution Authorization and Governance Layer.
 *
 * This file MUST NOT contain:
 * - authorization granting logic
 * - authorization override logic
 * - execution logic
 * - permission escalation logic
 * - enforcement logic
 * - mutation logic
 */


import type {
    AgentExecutionAuthorizationContract
} from "../AgentExecutionAuthorizationContract";

import type {
    AgentExecutionAuthorizationEvidence
} from "../evidence/AgentExecutionAuthorizationEvidence";



export interface AgentExecutionAuthorizationGovernanceAdapter {


    /**
     * Authorization source provided
     * to governance layer
     */
    readonly authorization: AgentExecutionAuthorizationContract;



    /**
     * Authorization evidence reference
     */
    readonly evidence: AgentExecutionAuthorizationEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}