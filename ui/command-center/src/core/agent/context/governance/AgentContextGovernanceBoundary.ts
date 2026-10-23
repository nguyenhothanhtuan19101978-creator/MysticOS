/**
 * MysticOS Agent Context Governance Boundary
 *
 * MCK-036.4
 *
 * Defines read-only boundary between
 * Agent Context and Governance systems.
 *
 * This file MUST NOT contain:
 * - governance decision logic
 * - policy evaluation
 * - authority granting
 * - enforcement logic
 * - context mutation
 * - execution logic
 */


import type {
    AgentContextContract
} from "../AgentContextContract";



export interface AgentContextGovernanceBoundary {


    /**
     * Context source observed
     * by governance layer
     */
    readonly context: AgentContextContract;



    /**
     * Governance boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}