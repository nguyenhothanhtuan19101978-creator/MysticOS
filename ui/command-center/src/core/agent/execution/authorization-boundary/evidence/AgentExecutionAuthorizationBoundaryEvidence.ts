/**
 * MysticOS Agent Execution Authorization Boundary Evidence
 *
 * MCK-054.2
 *
 * Defines observable evidence generated
 * from Agent Execution Authorization Boundary.
 *
 * This file MUST NOT contain:
 * - authorization grant logic
 * - permission assignment logic
 * - boundary creation logic
 * - execution logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionAuthorizationBoundaryContract
} from "../AgentExecutionAuthorizationBoundaryContract";



export interface AgentExecutionAuthorizationBoundaryEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Authorization boundary reference
     */
    readonly boundary: AgentExecutionAuthorizationBoundaryContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}