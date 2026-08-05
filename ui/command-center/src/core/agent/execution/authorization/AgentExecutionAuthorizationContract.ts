/**
 * MysticOS Agent Execution Authorization Contract
 *
 * MCK-045.1
 *
 * Defines authorization boundary for
 * Agent execution authority tracking.
 *
 * This contract MUST NOT contain:
 * - permission granting logic
 * - execution logic
 * - runtime invocation logic
 * - authority escalation logic
 * - mutation logic
 */


export type AgentExecutionAuthorizationState =
    | "PENDING"
    | "AUTHORIZED"
    | "DENIED"
    | "EXPIRED"
    | "UNKNOWN";



export interface AgentExecutionAuthorizationContract {


    /**
     * Authorization identifier
     */
    readonly id: string;



    /**
     * Authorization state
     */
    readonly state: AgentExecutionAuthorizationState;



    /**
     * Decision source reference
     */
    readonly decisionReference: string;



    /**
     * Governance source reference
     */
    readonly governanceReference: string;



    /**
     * Constitution source reference
     */
    readonly constitutionReference: string;



    /**
     * Authorization creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}