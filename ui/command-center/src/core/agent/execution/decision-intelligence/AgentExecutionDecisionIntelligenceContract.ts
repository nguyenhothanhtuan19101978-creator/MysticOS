/**
 * MysticOS Agent Execution Decision Intelligence Contract
 *
 * MCK-051.1
 *
 * Defines decision intelligence boundary
 * supporting Agent execution decision preparation.
 *
 * This contract MUST NOT contain:
 * - decision authority logic
 * - execution approval logic
 * - authorization logic
 * - permission granting logic
 * - runtime invocation logic
 * - mutation logic
 */


export type AgentExecutionDecisionIntelligenceState =
    | "PENDING"
    | "ANALYZED"
    | "UNKNOWN";



export type AgentExecutionDecisionRecommendation =
    | "PROCEED"
    | "REVIEW"
    | "STOP"
    | "UNKNOWN";



export interface AgentExecutionDecisionIntelligenceContract {


    /**
     * Intelligence identifier
     */
    readonly id: string;



    /**
     * Analysis state
     */
    readonly state: AgentExecutionDecisionIntelligenceState;



    /**
     * Recommendation signal
     */
    readonly recommendation: AgentExecutionDecisionRecommendation;



    /**
     * Intent validation reference
     */
    readonly validationReference: string;



    /**
     * Constraint reference
     */
    readonly constraintReference: string;



    /**
     * Risk assessment reference
     */
    readonly riskReference: string;



    /**
     * Confidence reference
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