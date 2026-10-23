/**
 * MysticOS Agent Runtime Intelligence Boundary
 *
 * MCK-031.4
 *
 * Defines the boundary between
 * Agent Runtime and Intelligence systems.
 *
 * This file MUST NOT contain:
 * - intelligence execution logic
 * - reasoning logic
 * - decision logic
 * - autonomous behavior
 * - mutation logic
 */


import type {
    AgentRuntimeContract
} from "../AgentRuntimeContract";



export interface AgentRuntimeIntelligenceBoundary {


    /**
     * Runtime source observed by intelligence layer
     */
    readonly runtime: AgentRuntimeContract;



    /**
     * Intelligence boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}