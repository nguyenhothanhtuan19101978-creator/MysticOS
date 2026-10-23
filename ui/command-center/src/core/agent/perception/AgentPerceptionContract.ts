/**
 * MysticOS Agent Perception Contract
 *
 * MCK-037.1
 *
 * Defines perception boundary for
 * Agent observation systems.
 *
 * This contract MUST NOT contain:
 * - interpretation logic
 * - reasoning logic
 * - decision logic
 * - execution logic
 * - learning logic
 * - mutation logic
 */


export type AgentPerceptionState =
    | "RECEIVED"
    | "OBSERVED"
    | "AVAILABLE"
    | "UNKNOWN";



export interface AgentPerceptionContract {


    /**
     * Perception identifier
     */
    readonly id: string;



    /**
     * Perception state
     */
    readonly state: AgentPerceptionState;



    /**
     * Signal source
     */
    readonly source: string;



    /**
     * Signal reference
     */
    readonly reference: string;



    /**
     * Observation timestamp
     */
    readonly observedAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}