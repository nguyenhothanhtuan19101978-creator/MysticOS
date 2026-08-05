/**
 * MysticOS Agent Planning Governance Boundary
 *
 * MCK-040.4
 *
 * Defines read-only boundary between
 * Agent Planning and Agent Governance.
 *
 * This file MUST NOT contain:
 * - planning approval logic
 * - policy evaluation logic
 * - authority granting logic
 * - execution permission logic
 * - enforcement logic
 * - mutation logic
 */


import type {
    AgentPlanningContract
} from "../AgentPlanningContract";



export interface AgentPlanningGovernanceBoundary {


    /**
     * Planning source observed
     * by governance layer
     */
    readonly planning: AgentPlanningContract;



    /**
     * Governance boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}