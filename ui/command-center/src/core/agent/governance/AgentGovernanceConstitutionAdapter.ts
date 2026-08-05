/**
 * MysticOS Agent Governance Constitution Adapter
 *
 * MCK-033.3
 *
 * Defines observation boundary between
 * Agent Governance and Constitution Governance.
 *
 * This file MUST NOT contain:
 * - Constitution mutation logic
 * - authority granting logic
 * - policy execution
 * - permission enforcement
 * - decision logic
 */


import type {
    AgentGovernanceContract
} from "./AgentGovernanceContract";



export interface AgentGovernanceConstitutionAdapter {


    /**
     * Governance contract observed
     * by Constitution layer
     */
    readonly governance: AgentGovernanceContract;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Observation timestamp
     */
    readonly observedAt: string;

}