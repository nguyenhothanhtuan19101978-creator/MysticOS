/**
 * MysticOS Agent Execution Authorization Boundary Governance Adapter
 *
 * MCK-054.3
 *
 * Defines read-only boundary between
 * Agent Execution Authorization Boundary and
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
    AgentExecutionAuthorizationBoundaryContract
} from "../AgentExecutionAuthorizationBoundaryContract";

import type {
    AgentExecutionAuthorizationBoundaryEvidence
} from "../evidence/AgentExecutionAuthorizationBoundaryEvidence";



export interface AgentExecutionAuthorizationBoundaryGovernanceAdapter {


    /**
     * Authorization boundary source
     * provided to governance layer
     */
    readonly boundary: AgentExecutionAuthorizationBoundaryContract;



    /**
     * Boundary evidence reference
     */
    readonly evidence: AgentExecutionAuthorizationBoundaryEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}