/**
 * MysticOS Agent Execution Governance Decision Evidence
 *
 * MCK-052.2
 *
 * Defines observable evidence generated
 * from Agent Execution Governance Decision boundary.
 *
 * This file MUST NOT contain:
 * - decision generation logic
 * - decision override logic
 * - execution logic
 * - authorization logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionGovernanceDecisionContract
} from "../AgentExecutionGovernanceDecisionContract";



export interface AgentExecutionGovernanceDecisionEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Governance decision reference
     */
    readonly decision: AgentExecutionGovernanceDecisionContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}