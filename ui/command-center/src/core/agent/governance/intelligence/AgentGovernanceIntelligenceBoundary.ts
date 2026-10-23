/**
 * MysticOS Agent Governance Intelligence Boundary
 *
 * MCK-033.4
 *
 * Defines the boundary between
 * Agent Governance and Intelligence systems.
 *
 * This file MUST NOT contain:
 * - governance decision logic
 * - policy reasoning
 * - authority evaluation
 * - enforcement logic
 * - mutation logic
 */


import type {
    AgentGovernanceContract
} from "../AgentGovernanceContract";



export interface AgentGovernanceIntelligenceBoundary {


    /**
     * Governance source observed
     * by intelligence layer
     */
    readonly governance: AgentGovernanceContract;



    /**
     * Intelligence boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}