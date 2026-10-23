/**
 * MysticOS Agent Awareness Contract
 *
 * MCK-038.1
 *
 * Defines awareness boundary for
 * Agent perception understanding systems.
 *
 * This contract MUST NOT contain:
 * - reasoning logic
 * - interpretation logic
 * - decision logic
 * - planning logic
 * - execution logic
 * - mutation logic
 */


export type AgentAwarenessState =
    | "AWARE"
    | "PARTIAL"
    | "LIMITED"
    | "UNKNOWN";



export interface AgentAwarenessContract {


    /**
     * Awareness identifier
     */
    readonly id: string;



    /**
     * Awareness state
     */
    readonly state: AgentAwarenessState;



    /**
     * Related perception reference
     */
    readonly perceptionReference: string;



    /**
     * Related context reference
     */
    readonly contextReference: string;



    /**
     * Awareness observation timestamp
     */
    readonly observedAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}