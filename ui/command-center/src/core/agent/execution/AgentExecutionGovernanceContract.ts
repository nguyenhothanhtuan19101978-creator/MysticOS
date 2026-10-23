/**
 * MysticOS Agent Execution Governance Contract
 *
 * MCK-042.1
 *
 * Defines governance boundary for
 * Agent execution authorization systems.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - runtime invocation logic
 * - side-effect logic
 * - permission escalation logic
 * - mutation logic
 */


export type AgentExecutionGovernanceState =
    | "PROPOSED"
    | "UNDER_REVIEW"
    | "AUTHORIZED"
    | "BLOCKED"
    | "UNKNOWN";



export interface AgentExecutionGovernanceContract {


    /**
     * Execution governance identifier
     */
    readonly id: string;



    /**
     * Governance state
     */
    readonly state: AgentExecutionGovernanceState;



    /**
     * Action source reference
     */
    readonly actionReference: string;



    /**
     * Constitution reference
     */
    readonly constitutionReference: string;



    /**
     * Governance creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}