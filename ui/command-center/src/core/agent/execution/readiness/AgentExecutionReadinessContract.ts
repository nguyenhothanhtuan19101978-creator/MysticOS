/**
 * MysticOS Agent Execution Readiness Contract
 *
 * MCK-046.1
 *
 * Defines readiness boundary for
 * Agent execution preparation state.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - runtime invocation logic
 * - authorization granting logic
 * - permission escalation logic
 * - mutation logic
 */


export type AgentExecutionReadinessState =
    | "PENDING"
    | "READY"
    | "NOT_READY"
    | "UNKNOWN";



export interface AgentExecutionReadinessContract {


    /**
     * Readiness identifier
     */
    readonly id: string;



    /**
     * Current readiness state
     */
    readonly state: AgentExecutionReadinessState;



    /**
     * Authorization reference
     */
    readonly authorizationReference: string;



    /**
     * Decision reference
     */
    readonly decisionReference: string;



    /**
     * Governance reference
     */
    readonly governanceReference: string;



    /**
     * Constitution reference
     */
    readonly constitutionReference: string;



    /**
     * Readiness creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}