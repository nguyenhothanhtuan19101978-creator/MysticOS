/**
 * MysticOS Agent Action Governance Boundary
 *
 * MCK-041.4
 *
 * Defines read-only boundary between
 * Agent Action and Agent Governance.
 *
 * This file MUST NOT contain:
 * - action execution logic
 * - approval logic
 * - permission granting logic
 * - authority escalation logic
 * - enforcement logic
 * - mutation logic
 */


import type {
    AgentActionContract
} from "../AgentActionContract";



export interface AgentActionGovernanceBoundary {


    /**
     * Action source observed
     * by governance layer
     */
    readonly action: AgentActionContract;



    /**
     * Governance boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}