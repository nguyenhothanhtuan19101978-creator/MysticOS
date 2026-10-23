/**
 * MysticOS Agent Execution Governance Evidence
 *
 * MCK-042.2
 *
 * Defines observable evidence generated
 * from Agent Execution Governance boundary.
 *
 * This file MUST NOT contain:
 * - authorization logic
 * - execution logic
 * - validation decision logic
 * - permission logic
 * - side-effect logic
 * - mutation logic
 */


import type {
    AgentExecutionGovernanceContract
} from "../AgentExecutionGovernanceContract";



export interface AgentExecutionGovernanceEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Execution governance contract reference
     */
    readonly executionGovernance: AgentExecutionGovernanceContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}