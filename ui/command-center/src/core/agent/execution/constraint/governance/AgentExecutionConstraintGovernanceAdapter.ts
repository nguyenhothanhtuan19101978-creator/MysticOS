/**
 * MysticOS Agent Execution Constraint Governance Adapter
 *
 * MCK-048.3
 *
 * Defines read-only boundary between
 * Agent Execution Constraint and Governance Layer.
 *
 * This file MUST NOT contain:
 * - constraint enforcement logic
 * - constraint override logic
 * - execution logic
 * - authorization logic
 * - permission escalation logic
 * - mutation logic
 */


import type {
    AgentExecutionConstraintContract
} from "../AgentExecutionConstraintContract";

import type {
    AgentExecutionConstraintEvidence
} from "../evidence/AgentExecutionConstraintEvidence";



export interface AgentExecutionConstraintGovernanceAdapter {


    /**
     * Constraint source provided
     * to governance layer
     */
    readonly constraint: AgentExecutionConstraintContract;



    /**
     * Constraint evidence reference
     */
    readonly evidence: AgentExecutionConstraintEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}