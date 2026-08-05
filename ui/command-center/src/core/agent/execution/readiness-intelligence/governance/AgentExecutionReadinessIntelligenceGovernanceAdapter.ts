/**
 * MysticOS Agent Execution Readiness Intelligence Governance Adapter
 *
 * MCK-055.3
 *
 * Defines read-only boundary between
 * Agent Execution Readiness Intelligence and
 * Governance Layer.
 *
 * This file MUST NOT contain:
 * - execution decision logic
 * - authorization grant logic
 * - permission assignment logic
 * - readiness calculation logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionReadinessIntelligenceContract
} from "../AgentExecutionReadinessIntelligenceContract";

import type {
    AgentExecutionReadinessIntelligenceEvidence
} from "../evidence/AgentExecutionReadinessIntelligenceEvidence";



export interface AgentExecutionReadinessIntelligenceGovernanceAdapter {


    /**
     * Readiness intelligence source
     * provided to governance layer
     */
    readonly intelligence: AgentExecutionReadinessIntelligenceContract;



    /**
     * Readiness evidence reference
     */
    readonly evidence: AgentExecutionReadinessIntelligenceEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}