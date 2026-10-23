/**
 * MysticOS Agent Context Contract
 *
 * MCK-036.1
 *
 * Defines contextual boundary for Agent systems.
 *
 * This contract MUST NOT contain:
 * - reasoning logic
 * - decision logic
 * - execution logic
 * - learning logic
 * - mutation logic
 */


export type AgentContextState =
    | "OBSERVED"
    | "AVAILABLE"
    | "LIMITED"
    | "UNKNOWN";



export interface AgentContextContract {


    /**
     * Context identifier
     */
    readonly id: string;



    /**
     * Context observation state
     */
    readonly state: AgentContextState;



    /**
     * Context source
     */
    readonly source: string;



    /**
     * Context payload reference
     */
    readonly reference: string;



    /**
     * Context creation timestamp
     */
    readonly createdAt: string;



    /**
     * Context contract version
     */
    readonly version: string;

}