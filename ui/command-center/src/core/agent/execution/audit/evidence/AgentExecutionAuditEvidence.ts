/**
 * MysticOS Agent Execution Audit Evidence
 *
 * MCK-043.2
 *
 * Defines observable evidence generated
 * from Agent Execution Audit boundary.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - authorization logic
 * - audit decision logic
 * - permission logic
 * - side-effect logic
 * - mutation logic
 */


import type {
    AgentExecutionAuditContract
} from "../AgentExecutionAuditContract";



export interface AgentExecutionAuditEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Audit contract reference
     */
    readonly audit: AgentExecutionAuditContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}