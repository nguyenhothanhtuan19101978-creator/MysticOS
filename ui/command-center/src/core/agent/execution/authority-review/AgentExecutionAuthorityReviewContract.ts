/**
 * MysticOS Agent Execution Authority Review Contract
 *
 * MCK-056.1
 *
 * Defines authority review boundary
 * before potential execution authority consideration.
 *
 * This contract MUST NOT contain:
 * - authority grant logic
 * - execution approval logic
 * - permission assignment logic
 * - runtime invocation logic
 * - side effect logic
 * - mutation logic
 */


export type AgentExecutionAuthorityReviewState =
    | "PENDING"
    | "REVIEWED"
    | "REQUIRES_HUMAN_REVIEW"
    | "BLOCKED"
    | "UNKNOWN";



export interface AgentExecutionAuthorityReviewContract {


    /**
     * Authority review identifier
     */
    readonly id: string;



    /**
     * Review state
     */
    readonly state: AgentExecutionAuthorityReviewState;



    /**
     * Governance decision reference
     */
    readonly governanceDecisionReference: string;



    /**
     * Authorization boundary reference
     */
    readonly authorizationBoundaryReference: string;



    /**
     * Readiness intelligence reference
     */
    readonly readinessIntelligenceReference: string;



    /**
     * Constitution reference
     */
    readonly constitutionReference: string;



    /**
     * Review creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}