/**
 * MysticOS Agent Execution Audit Contract
 *
 * MCK-043.1
 *
 * Defines audit boundary for
 * Agent execution governance tracking.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - authorization logic
 * - runtime invocation logic
 * - policy mutation logic
 * - side-effect logic
 */


export type AgentExecutionAuditState =
    | "CREATED"
    | "OBSERVED"
    | "RECORDED"
    | "UNKNOWN";



export interface AgentExecutionAuditContract {


    /**
     * Audit identifier
     */
    readonly id: string;



    /**
     * Audit state
     */
    readonly state: AgentExecutionAuditState;



    /**
     * Action reference
     */
    readonly actionReference: string;



    /**
     * Governance reference
     */
    readonly governanceReference: string;



    /**
     * Constitution reference
     */
    readonly constitutionReference: string;



    /**
     * Audit creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}