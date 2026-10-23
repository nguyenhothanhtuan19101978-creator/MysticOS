/**
 * MysticOS Agent Execution Authorization Intelligence Evidence
 *
 * MCK-053.2
 *
 * Defines observable evidence generated
 * from Agent Execution Authorization Intelligence boundary.
 *
 * This file MUST NOT contain:
 * - authorization grant logic
 * - permission assignment logic
 * - recommendation calculation logic
 * - execution logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionAuthorizationIntelligenceContract
} from "../AgentExecutionAuthorizationIntelligenceContract";



export interface AgentExecutionAuthorizationIntelligenceEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Authorization intelligence reference
     */
    readonly intelligence: AgentExecutionAuthorizationIntelligenceContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}