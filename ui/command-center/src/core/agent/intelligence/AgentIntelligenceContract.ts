/**
 * MysticOS Agent Intelligence Contract
 *
 * MCK-034.1
 *
 * Defines intelligence boundary for Agent systems.
 *
 * This contract MUST NOT contain:
 * - reasoning execution
 * - decision making
 * - learning algorithms
 * - autonomous behavior
 * - action execution
 * - mutation logic
 */


import type {
    AgentRuntimeContract
} from "../runtime/AgentRuntimeContract";

import type {
    AgentMemoryContract
} from "../memory/AgentMemoryContract";

import type {
    AgentGovernanceContract
} from "../governance/AgentGovernanceContract";



export type AgentIntelligenceState =
    | "OBSERVED"
    | "CONTEXTUALIZED"
    | "ANALYZED"
    | "RESTRICTED";



export interface AgentIntelligenceContract {


    /**
     * Runtime context source
     */
    readonly runtime: AgentRuntimeContract;



    /**
     * Memory context source
     */
    readonly memory: AgentMemoryContract;



    /**
     * Governance context source
     */
    readonly governance: AgentGovernanceContract;



    /**
     * Intelligence observation state
     */
    readonly state: AgentIntelligenceState;



    /**
     * Intelligence contract version
     */
    readonly version: string;



    /**
     * Contract creation timestamp
     */
    readonly createdAt: string;

}