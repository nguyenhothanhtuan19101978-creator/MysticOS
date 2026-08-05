/**
 * MysticOS Agent Execution Governance Decision Contract
 *
 * MCK-052.1
 *
 * Defines governance decision boundary
 * for Agent execution preparation.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - authorization execution logic
 * - runtime invocation logic
 * - permission escalation logic
 * - constitution mutation logic
 * - side-effect logic
 */


export type AgentExecutionGovernanceDecisionState =
    | "PENDING"
    | "APPROVED"
    | "REVIEW_REQUIRED"
    | "REJECTED"
    | "UNKNOWN";



export interface AgentExecutionGovernanceDecisionContract {


    /**
     * Governance decision identifier
     */
    readonly id: string;



    /**
     * Decision state
     */
    readonly state: AgentExecutionGovernanceDecisionState;



    /**
     * Constraint reference
     */
    readonly constraintReference: string;



    /**
     * Risk assessment reference
     */
    readonly riskReference: string;



    /**
     * Confidence assessment reference
     */
    readonly confidenceReference: string;



    /**
     * Decision intelligence reference
     */
    readonly intelligenceReference: string;



    /**
     * Constitution reference
     */
    readonly constitutionReference: string;



    /**
     * Decision timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}