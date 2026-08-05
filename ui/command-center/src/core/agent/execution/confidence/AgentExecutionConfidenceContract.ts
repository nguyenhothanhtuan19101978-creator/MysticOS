/**
 * MysticOS Agent Execution Confidence Contract
 *
 * MCK-050.1
 *
 * Defines confidence assessment boundary
 * for Agent execution preparation.
 *
 * This contract MUST NOT contain:
 * - execution approval logic
 * - confidence calculation logic
 * - authorization logic
 * - permission granting logic
 * - runtime invocation logic
 * - mutation logic
 */


export type AgentExecutionConfidenceLevel =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "UNKNOWN";



export type AgentExecutionConfidenceState =
    | "PENDING"
    | "ASSESSED"
    | "UNKNOWN";



export interface AgentExecutionConfidenceContract {


    /**
     * Confidence assessment identifier
     */
    readonly id: string;



    /**
     * Assessment state
     */
    readonly state: AgentExecutionConfidenceState;



    /**
     * Confidence level
     */
    readonly confidenceLevel: AgentExecutionConfidenceLevel;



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
     * Constitution reference
     */
    readonly constitutionReference: string;



    /**
     * Assessment creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}