/**
 * MysticOS Agent Awareness Intelligence Adapter
 *
 * MCK-038.3
 *
 * Defines read-only boundary between
 * Agent Awareness and Agent Intelligence.
 *
 * This file MUST NOT contain:
 * - awareness interpretation logic
 * - reasoning logic
 * - inference logic
 * - decision logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentAwarenessContract
} from "../AgentAwarenessContract";

import type {
    AgentAwarenessEvidence
} from "../evidence/AgentAwarenessEvidence";



export interface AgentAwarenessIntelligenceAdapter {


    /**
     * Awareness source provided
     * to intelligence layer
     */
    readonly awareness: AgentAwarenessContract;



    /**
     * Awareness evidence reference
     */
    readonly evidence: AgentAwarenessEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}