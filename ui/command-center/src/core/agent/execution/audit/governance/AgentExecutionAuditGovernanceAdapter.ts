/**
 * MysticOS Agent Execution Audit Governance Adapter
 *
 * MCK-043.3
 *
 * Defines read-only boundary between
 * Agent Execution Audit and Agent Governance.
 *
 * This file MUST NOT contain:
 * - audit evaluation logic
 * - execution decision logic
 * - authorization logic
 * - permission granting logic
 * - enforcement logic
 * - mutation logic
 */


import type {
    AgentExecutionAuditContract
} from "../AgentExecutionAuditContract";

import type {
    AgentExecutionAuditEvidence
} from "../evidence/AgentExecutionAuditEvidence";



export interface AgentExecutionAuditGovernanceAdapter {


    /**
     * Audit source provided
     * to governance layer
     */
    readonly audit: AgentExecutionAuditContract;



    /**
     * Audit evidence reference
     */
    readonly evidence: AgentExecutionAuditEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}