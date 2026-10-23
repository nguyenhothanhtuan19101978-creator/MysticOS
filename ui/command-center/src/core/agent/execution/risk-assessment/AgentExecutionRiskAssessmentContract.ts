/**
 * MysticOS Agent Execution Risk Assessment Contract
 *
 * MCK-049.1
 *
 * Defines risk assessment boundary
 * for Agent execution preparation.
 *
 * This contract MUST NOT contain:
 * - risk mitigation execution logic
 * - blocking logic
 * - authorization logic
 * - permission granting logic
 * - runtime invocation logic
 * - mutation logic
 */


export type AgentExecutionRiskLevel =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL"
    | "UNKNOWN";



export type AgentExecutionRiskAssessmentState =
    | "PENDING"
    | "ASSESSED"
    | "UNKNOWN";



export interface AgentExecutionRiskAssessmentContract {


    /**
     * Risk assessment identifier
     */
    readonly id: string;



    /**
     * Assessment state
     */
    readonly state: AgentExecutionRiskAssessmentState;



    /**
     * Risk level
     */
    readonly riskLevel: AgentExecutionRiskLevel;



    /**
     * Intent validation reference
     */
    readonly validationReference: string;



    /**
     * Constraint reference
     */
    readonly constraintReference: string;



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