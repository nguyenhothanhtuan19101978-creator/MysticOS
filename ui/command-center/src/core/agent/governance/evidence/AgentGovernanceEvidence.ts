/**
 * MysticOS Agent Governance Evidence
 *
 * MCK-033.2
 *
 * Defines observable evidence generated
 * from Agent Governance boundary.
 *
 * This file MUST NOT contain:
 * - authority granting logic
 * - policy execution
 * - permission decisions
 * - enforcement logic
 * - mutation logic
 */


import type {
    AgentGovernanceContract
} from "../AgentGovernanceContract";



export interface AgentGovernanceEvidence {


    /**
     * Evidence identifier
     */
    readonly id: string;



    /**
     * Referenced governance contract
     */
    readonly governance: AgentGovernanceContract;



    /**
     * Observation timestamp
     */
    readonly observedAt: string;



    /**
     * Evidence origin
     */
    readonly source: string;

}