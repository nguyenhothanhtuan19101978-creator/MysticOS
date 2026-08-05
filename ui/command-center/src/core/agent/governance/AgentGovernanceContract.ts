/**
 * MysticOS Agent Governance Contract
 *
 * MCK-033.1
 *
 * Defines governance boundary for Agent systems.
 *
 * This contract MUST NOT contain:
 * - authority granting logic
 * - policy execution
 * - permission mutation
 * - decision enforcement
 * - runtime control
 */


import type {
    AgentIdentityContract
} from "../AgentIdentityContract";



export type AgentGovernanceState =
    | "OBSERVED"
    | "ALIGNED"
    | "RESTRICTED"
    | "SUSPENDED";



export interface AgentGovernanceContract {


    /**
     * Governed agent identity
     */
    readonly agent: AgentIdentityContract;



    /**
     * Current governance observation state
     */
    readonly state: AgentGovernanceState;



    /**
     * Governance contract version
     */
    readonly version: string;



    /**
     * Contract creation timestamp
     */
    readonly createdAt: string;

}