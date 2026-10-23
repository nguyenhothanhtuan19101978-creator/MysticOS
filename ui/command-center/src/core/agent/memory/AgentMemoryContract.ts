/**
 * MysticOS Agent Memory Contract
 *
 * MCK-032.1
 *
 * Defines memory boundary for Agent systems.
 *
 * This contract MUST NOT contain:
 * - memory storage logic
 * - read/write operations
 * - mutation logic
 * - retrieval algorithms
 * - memory governance decisions
 */


import type {
    AgentIdentityContract
} from "../AgentIdentityContract";



export type AgentMemoryScope =
    | "IDENTITY"
    | "EXPERIENCE"
    | "KNOWLEDGE"
    | "OBSERVATION";



export interface AgentMemoryContract {


    /**
     * Owner agent identity
     */
    readonly agent: AgentIdentityContract;



    /**
     * Memory scope classification
     */
    readonly scope: AgentMemoryScope;



    /**
     * Memory contract version
     */
    readonly version: string;



    /**
     * Contract creation timestamp
     */
    readonly createdAt: string;

}