/**
 * MysticOS Agent Identity Contract
 *
 * MCK-030.1
 *
 * Defines the immutable identity contract
 * of an Agent within MysticOS.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - lifecycle logic
 * - memory logic
 * - permission logic
 * - mutation logic
 */


export type AgentIdentityKind =
    | "SYSTEM"
    | "INTELLIGENCE"
    | "RUNTIME"
    | "GOVERNANCE"
    | "OBSERVER";


export interface AgentIdentityContract {


    /**
     * Unique immutable agent identifier
     */
    readonly id: string;



    /**
     * Human-readable agent name
     */
    readonly name: string;



    /**
     * Identity classification
     */
    readonly kind: AgentIdentityKind;



    /**
     * Contract version
     */
    readonly version: string;



    /**
     * Creation timestamp
     */
    readonly createdAt: string;



    /**
     * Optional constitutional reference
     */
    readonly constitutionRef?: string;

}