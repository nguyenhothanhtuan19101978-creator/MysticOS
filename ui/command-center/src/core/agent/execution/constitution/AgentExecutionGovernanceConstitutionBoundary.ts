/**
 * MysticOS Agent Execution Governance Constitution Boundary
 *
 * MCK-042.4
 *
 * Defines read-only boundary between
 * Agent Execution Governance and Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - authority granting logic
 * - execution authorization logic
 * - policy enforcement logic
 * - runtime invocation logic
 * - side-effect logic
 */


import type {
    AgentExecutionGovernanceContract
} from "../AgentExecutionGovernanceContract";



export interface AgentExecutionGovernanceConstitutionBoundary {


    /**
     * Execution governance source
     * observed by Constitution layer
     */
    readonly executionGovernance: AgentExecutionGovernanceContract;



    /**
     * Constitution reference identifier
     */
    readonly constitutionReference: string;



    /**
     * Boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}