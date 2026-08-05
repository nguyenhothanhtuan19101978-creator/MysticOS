/**
 * MysticOS Agent Planning Intelligence Adapter
 *
 * MCK-040.3
 *
 * Defines read-only boundary between
 * Agent Planning and Agent Intelligence.
 *
 * This file MUST NOT contain:
 * - planning generation logic
 * - optimization logic
 * - reasoning logic
 * - decision logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentPlanningContract
} from "../AgentPlanningContract";

import type {
    AgentPlanningEvidence
} from "../evidence/AgentPlanningEvidence";



export interface AgentPlanningIntelligenceAdapter {


    /**
     * Planning source provided
     * to intelligence layer
     */
    readonly planning: AgentPlanningContract;



    /**
     * Planning evidence reference
     */
    readonly evidence: AgentPlanningEvidence;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}