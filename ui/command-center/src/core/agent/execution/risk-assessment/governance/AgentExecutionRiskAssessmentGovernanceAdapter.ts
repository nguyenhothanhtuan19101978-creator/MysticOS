/**
 * MysticOS Agent Execution Risk Assessment Governance Adapter
 *
 * MCK-049.3
 *
 * Defines read-only boundary between
 * Agent Execution Risk Assessment and Governance Layer.
 *
 * This file MUST NOT contain:
 * - risk calculation logic
 * - risk override logic
 * - risk mitigation logic
 * - execution logic
 * - authorization logic
 * - mutation logic
 */


import type {
    AgentExecutionRiskAssessmentContract
} from "../AgentExecutionRiskAssessmentContract";

import type {
    AgentExecutionRiskAssessmentEvidence
} from "../evidence/AgentExecutionRiskAssessmentEvidence";



export interface AgentExecutionRiskAssessmentGovernanceAdapter {


    /**
     * Risk assessment source provided
     * to governance layer
     */
    readonly assessment: AgentExecutionRiskAssessmentContract;



    /**
     * Risk evidence reference
     */
    readonly evidence: AgentExecutionRiskAssessmentEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}