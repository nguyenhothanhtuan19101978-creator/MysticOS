/**
 * MysticOS Agent Intelligence Runtime Boundary
 *
 * MCK-034.4
 *
 * Defines the boundary between
 * Agent Intelligence and Runtime systems.
 *
 * This file MUST NOT contain:
 * - runtime control logic
 * - execution dispatch
 * - lifecycle mutation
 * - action scheduling
 * - decision enforcement
 * - autonomous behavior
 */


import type {
    AgentIntelligenceContract
} from "../AgentIntelligenceContract";



export interface AgentIntelligenceRuntimeBoundary {


    /**
     * Intelligence source observed
     * by runtime boundary
     */
    readonly intelligence: AgentIntelligenceContract;



    /**
     * Runtime boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}