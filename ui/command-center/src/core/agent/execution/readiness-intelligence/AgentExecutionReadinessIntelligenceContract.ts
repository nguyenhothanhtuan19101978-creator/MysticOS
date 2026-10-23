/**
 * MysticOS Agent Execution Readiness Intelligence Contract
 *
 * MCK-055.1
 *
 * Defines readiness intelligence boundary
 * for Agent execution preparation.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - authorization grant logic
 * - permission assignment logic
 * - runtime invocation logic
 * - side effect logic
 * - mutation logic
 */


export type AgentExecutionReadinessIntelligenceState =
    | "PENDING"
    | "READY"
    | "NOT_READY"
    | "REVIEW_REQUIRED"
    | "UNKNOWN";



export interface AgentExecutionReadinessIntelligenceContract {


    /**
     * Readiness intelligence identifier
     */
    readonly id: string;



    /**
     * Current readiness state
     */
    readonly state: AgentExecutionReadinessIntelligenceState;



    /**
     * Governance decision reference
     */
    readonly governanceDecisionReference: string;



    /**
     * Authorization boundary reference
     */
    readonly authorizationBoundaryReference: string;



    /**
     * Constitution reference
     */
    readonly constitutionReference: string;



    /**
     * Readiness analysis timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}