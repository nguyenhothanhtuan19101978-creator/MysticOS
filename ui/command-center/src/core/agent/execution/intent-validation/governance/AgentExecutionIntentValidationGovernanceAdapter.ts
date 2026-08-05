/**
 * MysticOS Agent Execution Intent Validation Governance Adapter
 *
 * MCK-047.3
 *
 * Defines read-only boundary between
 * Agent Execution Intent Validation and Governance Layer.
 *
 * This file MUST NOT contain:
 * - validation logic
 * - validation override logic
 * - intent mutation logic
 * - execution logic
 * - authorization logic
 * - mutation logic
 */


import type {
    AgentExecutionIntentValidationContract
} from "../AgentExecutionIntentValidationContract";

import type {
    AgentExecutionIntentValidationEvidence
} from "../evidence/AgentExecutionIntentValidationEvidence";



export interface AgentExecutionIntentValidationGovernanceAdapter {


    /**
     * Intent validation source provided
     * to governance layer
     */
    readonly validation: AgentExecutionIntentValidationContract;



    /**
     * Validation evidence reference
     */
    readonly evidence: AgentExecutionIntentValidationEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}