/**
 * MysticOS Agent Execution Governance Decision Constitution Boundary
 *
 * MCK-052.3
 *
 * Defines read-only boundary between
 * Agent Execution Governance Decision and Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - decision generation logic
 * - decision override logic
 * - authorization granting logic
 * - execution logic
 * - runtime invocation logic
 */


import type {
    AgentExecutionGovernanceDecisionContract
} from "../AgentExecutionGovernanceDecisionContract";



export interface AgentExecutionGovernanceDecisionConstitutionBoundary {


    /**
     * Governance decision source observed
     * by Constitution layer
     */
    readonly decision: AgentExecutionGovernanceDecisionContract;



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