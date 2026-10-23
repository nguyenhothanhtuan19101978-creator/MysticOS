/**
 * MysticOS Agent Execution Authorization Boundary Contract
 *
 * MCK-054.1
 *
 * Defines authorization boundary conditions
 * for Agent execution preparation.
 *
 * This contract MUST NOT contain:
 * - authorization grant logic
 * - permission assignment logic
 * - execution logic
 * - runtime invocation logic
 * - privilege escalation logic
 * - mutation logic
 */


export type AgentExecutionAuthorizationBoundaryState =
    | "PENDING"
    | "BOUND"
    | "BLOCKED"
    | "UNKNOWN";



export interface AgentExecutionAuthorizationBoundaryContract {


    /**
     * Boundary identifier
     */
    readonly id: string;



    /**
     * Boundary state
     */
    readonly state: AgentExecutionAuthorizationBoundaryState;



    /**
     * Governance decision reference
     */
    readonly governanceDecisionReference: string;



    /**
     * Authorization intelligence reference
     */
    readonly authorizationIntelligenceReference: string;



    /**
     * Constitution reference
     */
    readonly constitutionReference: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}