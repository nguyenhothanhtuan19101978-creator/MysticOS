/**
 * MysticOS Agent Action Intelligence Adapter
 *
 * MCK-041.3
 *
 * Defines read-only boundary between
 * Agent Action and Agent Intelligence.
 *
 * This file MUST NOT contain:
 * - action generation logic
 * - execution logic
 * - permission logic
 * - decision logic
 * - side-effect logic
 * - mutation logic
 */


import type {
    AgentActionContract
} from "../AgentActionContract";

import type {
    AgentActionEvidence
} from "../evidence/AgentActionEvidence";



export interface AgentActionIntelligenceAdapter {


    /**
     * Action source provided
     * to intelligence layer
     */
    readonly action: AgentActionContract;



    /**
     * Action evidence reference
     */
    readonly evidence: AgentActionEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}