/**
 * MysticOS Agent Execution Authorization Intelligence Contract
 *
 * MCK-053.1
 *
 * Defines authorization intelligence boundary
 * supporting Agent execution authorization preparation.
 *
 * This contract MUST NOT contain:
 * - authorization grant logic
 * - permission assignment logic
 * - execution approval logic
 * - runtime invocation logic
 * - privilege escalation logic
 * - mutation logic
 */


export type AgentExecutionAuthorizationIntelligenceState =
    | "PENDING"
    | "ANALYZED"
    | "UNKNOWN";



export type AgentExecutionAuthorizationRecommendation =
    | "ELIGIBLE"
    | "REVIEW_REQUIRED"
    | "NOT_ELIGIBLE"
    | "UNKNOWN";



export interface AgentExecutionAuthorizationIntelligenceContract {


    /**
     * Intelligence identifier
     */
    readonly id: string;



    /**
     * Analysis state
     */
    readonly state: AgentExecutionAuthorizationIntelligenceState;



    /**
     * Authorization recommendation signal
     */
    readonly recommendation: AgentExecutionAuthorizationRecommendation;



    /**
     * Governance decision reference
     */
    readonly governanceDecisionReference: string;



    /**
     * Risk assessment reference
     */
    readonly riskReference: string;



    /**
     * Confidence assessment reference
     */
    readonly confidenceReference: string;



    /**
     * Constitution reference
     */
    readonly constitutionReference: string;



    /**
     * Contract creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}