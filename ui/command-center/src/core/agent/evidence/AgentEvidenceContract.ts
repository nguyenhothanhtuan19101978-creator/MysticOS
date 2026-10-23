/**
 * MysticOS Agent Evidence Contract
 *
 * MCK-035.1
 *
 * Defines unified evidence boundary
 * across Agent Foundation layers.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - decision logic
 * - authority logic
 * - mutation logic
 * - runtime control
 */


import type {
    AgentIdentityContract
} from "../AgentIdentityContract";

import type {
    AgentRuntimeContract
} from "../runtime/AgentRuntimeContract";

import type {
    AgentMemoryContract
} from "../memory/AgentMemoryContract";

import type {
    AgentGovernanceContract
} from "../governance/AgentGovernanceContract";

import type {
    AgentIntelligenceContract
} from "../intelligence/AgentIntelligenceContract";



export interface AgentEvidenceContract {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Identity observation source
     */
    readonly identity: AgentIdentityContract;



    /**
     * Runtime observation source
     */
    readonly runtime: AgentRuntimeContract;



    /**
     * Memory observation source
     */
    readonly memory: AgentMemoryContract;



    /**
     * Governance observation source
     */
    readonly governance: AgentGovernanceContract;



    /**
     * Intelligence observation source
     */
    readonly intelligence: AgentIntelligenceContract;



    /**
     * Evidence creation timestamp
     */
    readonly createdAt: string;



    /**
     * Evidence contract version
     */
    readonly version: string;

}