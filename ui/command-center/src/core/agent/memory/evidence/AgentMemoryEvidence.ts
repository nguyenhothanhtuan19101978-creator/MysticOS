/**
 * MysticOS Agent Memory Evidence
 *
 * MCK-032.2
 *
 * Defines observable evidence generated
 * from Agent Memory boundary.
 *
 * This file MUST NOT contain:
 * - memory storage logic
 * - read/write operations
 * - mutation logic
 * - retrieval logic
 * - governance decisions
 */


import type {
    AgentMemoryContract
} from "../AgentMemoryContract";



export interface AgentMemoryEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Referenced memory contract
     */
    readonly memory: AgentMemoryContract;



    /**
     * Observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin
     */
    readonly source: string;

}