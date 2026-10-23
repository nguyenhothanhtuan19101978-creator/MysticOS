/**
 * MysticOS Agent Perception Intelligence Boundary
 *
 * MCK-037.4
 *
 * Defines read-only boundary between
 * Agent Perception and Agent Intelligence.
 *
 * This file MUST NOT contain:
 * - interpretation logic
 * - inference logic
 * - reasoning logic
 * - decision logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentPerceptionContract
} from "../AgentPerceptionContract";

import type {
    AgentPerceptionEvidence
} from "../evidence/AgentPerceptionEvidence";



export interface AgentPerceptionIntelligenceBoundary {


    /**
     * Perception source observed
     * by intelligence layer
     */
    readonly perception: AgentPerceptionContract;



    /**
     * Evidence reference
     */
    readonly evidence: AgentPerceptionEvidence;



    /**
     * Boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}