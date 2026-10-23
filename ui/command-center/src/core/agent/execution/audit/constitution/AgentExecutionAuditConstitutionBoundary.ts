/**
 * MysticOS Agent Execution Audit Constitution Boundary
 *
 * MCK-043.4
 *
 * Defines read-only boundary between
 * Agent Execution Audit and Constitution Layer.
 *
 * This file MUST NOT contain:
 * - constitution mutation logic
 * - authority granting logic
 * - execution approval logic
 * - policy enforcement logic
 * - runtime invocation logic
 * - side-effect logic
 */


import type {
    AgentExecutionAuditContract
} from "../AgentExecutionAuditContract";



export interface AgentExecutionAuditConstitutionBoundary {


    /**
     * Audit source observed
     * by Constitution layer
     */
    readonly audit: AgentExecutionAuditContract;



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