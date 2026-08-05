/**
 * MysticOS Agent Execution Authority Review Evidence
 *
 * MCK-056.2
 *
 * Defines observable evidence generated
 * from Agent Execution Authority Review.
 *
 * This file MUST NOT contain:
 * - authority grant logic
 * - execution approval logic
 * - permission assignment logic
 * - review decision calculation logic
 * - runtime invocation logic
 * - mutation logic
 */


import type {
    AgentExecutionAuthorityReviewContract
} from "../AgentExecutionAuthorityReviewContract";



export interface AgentExecutionAuthorityReviewEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Authority review reference
     */
    readonly review: AgentExecutionAuthorityReviewContract;



    /**
     * Evidence observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin source
     */
    readonly source: string;

}