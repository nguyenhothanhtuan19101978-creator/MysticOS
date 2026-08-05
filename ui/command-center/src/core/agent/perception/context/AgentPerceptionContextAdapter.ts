/**
 * MysticOS Agent Perception Context Adapter
 *
 * MCK-037.3
 *
 * Defines read-only boundary between
 * Agent Perception and Agent Context.
 *
 * This file MUST NOT contain:
 * - signal interpretation logic
 * - context mutation logic
 * - reasoning logic
 * - decision logic
 * - execution logic
 */


import type {
    AgentPerceptionContract
} from "../AgentPerceptionContract";

import type {
    AgentPerceptionEvidence
} from "../evidence/AgentPerceptionEvidence";



export interface AgentPerceptionContextAdapter {


    /**
     * Perception source provided
     * to context layer
     */
    readonly perception: AgentPerceptionContract;



    /**
     * Perception evidence reference
     */
    readonly evidence: AgentPerceptionEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}