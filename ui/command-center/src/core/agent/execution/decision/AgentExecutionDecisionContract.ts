/**
 * MysticOS Agent Execution Decision Contract
 *
 * MCK-044.1
 *
 * Defines decision boundary for
 * Agent execution governance decisions.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - runtime invocation logic
 * - permission granting logic
 * - authority escalation logic
 * - mutation logic
 */


export type AgentExecutionDecisionState =
    | "PENDING"
    | "ALLOWED"
    | "BLOCKED"
    | "UNKNOWN";



export interface AgentExecutionDecisionContract {


    /**
     * Decision identifier
     */
    readonly id: string;



    /**
     * Decision state
     */
    readonly state: AgentExecutionDecisionState;



    /**
     * Action reference
     */
    readonly actionReference: string;



    /**
     * Governance reference
     */
    readonly governanceReference: string;



    /**
     * Audit reference
     */
    readonly auditReference: string;



    /**
     * Constitution reference
     */
    readonly constitutionReference: string;



    /**
     * Decision creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}