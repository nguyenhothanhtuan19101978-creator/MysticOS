/**
 * MysticOS Agent Execution Constraint Contract
 *
 * MCK-048.1
 *
 * Defines constraint boundary for
 * Agent execution limitation tracking.
 *
 * This contract MUST NOT contain:
 * - constraint enforcement logic
 * - execution logic
 * - authorization logic
 * - permission granting logic
 * - runtime invocation logic
 * - mutation logic
 */


export type AgentExecutionConstraintState =
    | "PENDING"
    | "SATISFIED"
    | "VIOLATED"
    | "UNKNOWN";



export interface AgentExecutionConstraintContract {


    /**
     * Constraint identifier
     */
    readonly id: string;



    /**
     * Constraint state
     */
    readonly state: AgentExecutionConstraintState;



    /**
     * Constraint description reference
     */
    readonly constraintReference: string;



    /**
     * Intent validation reference
     */
    readonly validationReference: string;



    /**
     * Action reference
     */
    readonly actionReference: string;



    /**
     * Constitution reference
     */
    readonly constitutionReference: string;



    /**
     * Constraint creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}