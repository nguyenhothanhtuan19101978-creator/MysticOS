/**
 * MysticOS Agent Awareness Governance Boundary
 *
 * MCK-038.4
 *
 * Defines read-only boundary between
 * Agent Awareness and Agent Governance.
 *
 * This file MUST NOT contain:
 * - policy evaluation logic
 * - governance decision logic
 * - authority granting
 * - enforcement logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentAwarenessContract
} from "../AgentAwarenessContract";



export interface AgentAwarenessGovernanceBoundary {


    /**
     * Awareness source observed
     * by governance layer
     */
    readonly awareness: AgentAwarenessContract;



    /**
     * Governance boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}