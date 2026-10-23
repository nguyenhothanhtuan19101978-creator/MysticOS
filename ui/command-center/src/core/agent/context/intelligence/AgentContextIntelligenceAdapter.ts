/**
 * MysticOS Agent Context Intelligence Adapter
 *
 * MCK-036.3
 *
 * Defines read-only boundary between
 * Agent Context and Agent Intelligence.
 *
 * This file MUST NOT contain:
 * - reasoning logic
 * - inference logic
 * - decision logic
 * - learning logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentContextContract
} from "../AgentContextContract";

import type {
    AgentContextEvidence
} from "../evidence/AgentContextEvidence";



export interface AgentContextIntelligenceAdapter {


    /**
     * Context source provided
     * to intelligence layer
     */
    readonly context: AgentContextContract;



    /**
     * Context evidence reference
     */
    readonly evidence: AgentContextEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}