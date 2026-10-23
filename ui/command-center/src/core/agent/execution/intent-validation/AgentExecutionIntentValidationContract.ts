/**
 * MysticOS Agent Execution Intent Validation Contract
 *
 * MCK-047.1
 *
 * Defines intent validation boundary
 * before Agent execution preparation.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - intent mutation logic
 * - authorization logic
 * - permission granting logic
 * - runtime invocation logic
 * - side-effect logic
 */


export type AgentExecutionIntentValidationState =
    | "PENDING"
    | "VALID"
    | "INVALID"
    | "UNKNOWN";



export interface AgentExecutionIntentValidationContract {


    /**
     * Validation identifier
     */
    readonly id: string;



    /**
     * Validation state
     */
    readonly state: AgentExecutionIntentValidationState;



    /**
     * Intent reference
     */
    readonly intentReference: string;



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
     * Validation creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}