/**
 * MysticOS Agent Memory Intelligence Boundary
 *
 * MCK-032.4
 *
 * Defines the boundary between
 * Agent Memory and Intelligence systems.
 *
 * This file MUST NOT contain:
 * - memory processing logic
 * - retrieval logic
 * - learning algorithms
 * - adaptive behavior
 * - mutation logic
 * - decision logic
 */


import type {
    AgentMemoryContract
} from "../AgentMemoryContract";



export interface AgentMemoryIntelligenceBoundary {


    /**
     * Memory source observed by intelligence layer
     */
    readonly memory: AgentMemoryContract;



    /**
     * Intelligence boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}