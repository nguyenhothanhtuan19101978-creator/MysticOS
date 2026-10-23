/**
 * MysticOS Agent Execution Constraint Evidence
 *
 * MCK-048.2
 *
 * Defines observable evidence generated
 * from Agent Execution Constraint boundary.
 *
 * This file MUST NOT contain:
 * - constraint enforcement logic
 * - constraint evaluation logic
 * - execution logic
 * - authorization logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionConstraintContract
} from "../AgentExecutionConstraintContract";



export interface AgentExecutionConstraintEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Constraint contract reference
     */
    readonly constraint: AgentExecutionConstraintContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}