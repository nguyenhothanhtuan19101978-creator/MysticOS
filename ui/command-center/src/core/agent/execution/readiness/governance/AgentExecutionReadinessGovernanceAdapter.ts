/**
 * MysticOS Agent Execution Readiness Governance Adapter
 *
 * MCK-046.3
 *
 * Defines read-only boundary between
 * Agent Execution Readiness and Governance Layer.
 *
 * This file MUST NOT contain:
 * - readiness evaluation logic
 * - readiness override logic
 * - execution logic
 * - authorization logic
 * - enforcement logic
 * - mutation logic
 */


import type {
    AgentExecutionReadinessContract
} from "../AgentExecutionReadinessContract";

import type {
    AgentExecutionReadinessEvidence
} from "../evidence/AgentExecutionReadinessEvidence";



export interface AgentExecutionReadinessGovernanceAdapter {


    /**
     * Readiness source provided
     * to governance layer
     */
    readonly readiness: AgentExecutionReadinessContract;



    /**
     * Readiness evidence reference
     */
    readonly evidence: AgentExecutionReadinessEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}