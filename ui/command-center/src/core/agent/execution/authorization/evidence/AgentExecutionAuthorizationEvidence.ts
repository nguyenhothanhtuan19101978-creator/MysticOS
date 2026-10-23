/**
 * MysticOS Agent Execution Authorization Evidence
 *
 * MCK-045.2
 *
 * Defines observable evidence generated
 * from Agent Execution Authorization boundary.
 *
 * This file MUST NOT contain:
 * - authorization granting logic
 * - execution logic
 * - permission logic
 * - runtime invocation logic
 * - side-effect logic
 * - mutation logic
 */


import type {
    AgentExecutionAuthorizationContract
} from "../AgentExecutionAuthorizationContract";



export interface AgentExecutionAuthorizationEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Authorization contract reference
     */
    readonly authorization: AgentExecutionAuthorizationContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}