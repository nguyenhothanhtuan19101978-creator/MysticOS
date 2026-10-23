/**
 * MysticOS Agent Action Contract
 *
 * MCK-041.1
 *
 * Defines action boundary for
 * Agent action representation systems.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - side-effect logic
 * - mutation logic
 * - authority logic
 * - permission granting logic
 */


export type AgentActionState =
    | "PROPOSED"
    | "VALIDATED"
    | "BLOCKED"
    | "UNKNOWN";



export interface AgentActionContract {


    /**
     * Action identifier
     */
    readonly id: string;



    /**
     * Action state
     */
    readonly state: AgentActionState;



    /**
     * Planning source reference
     */
    readonly planningReference: string;



    /**
     * Reasoning source reference
     */
    readonly reasoningReference: string;



    /**
     * Action creation timestamp
     */
    readonly createdAt: string;



    /**
     * Contract version
     */
    readonly version: string;

}