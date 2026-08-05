/**
 * MysticOS Agent Planning Contract
 *
 * MCK-040.1
 *
 * Defines planning boundary for
 * Agent cognitive planning systems.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - action logic
 * - authority logic
 * - governance decisions
 * - mutation logic
 */


export type AgentPlanningState =
    | "FORMING"
    | "STRUCTURED"
    | "READY"
    | "UNKNOWN";



export interface AgentPlanningContract {


    /**
     * Planning identifier
     */
    readonly id: string;



    /**
     * Planning state
     */
    readonly state: AgentPlanningState;



    /**
     * Reasoning source reference
     */
    readonly reasoningReference: string;



    /**
     * Intelligence source reference
     */
    readonly intelligenceReference: string;



    /**
     * Planning creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}