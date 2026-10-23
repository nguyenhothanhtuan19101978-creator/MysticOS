/**
 * MysticOS Agent Reasoning Contract
 *
 * MCK-039.1
 *
 * Defines reasoning boundary for
 * Agent cognitive processing systems.
 *
 * This contract MUST NOT contain:
 * - action logic
 * - execution logic
 * - authority logic
 * - governance decisions
 * - mutation logic
 */


export type AgentReasoningState =
    | "FORMING"
    | "STRUCTURED"
    | "ANALYZED"
    | "UNKNOWN";



export interface AgentReasoningContract {


    /**
     * Reasoning identifier
     */
    readonly id: string;



    /**
     * Reasoning state
     */
    readonly state: AgentReasoningState;



    /**
     * Intelligence source reference
     */
    readonly intelligenceReference: string;



    /**
     * Awareness source reference
     */
    readonly awarenessReference: string;



    /**
     * Reasoning observation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}