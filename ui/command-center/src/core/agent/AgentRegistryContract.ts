/**
 * MysticOS Agent Registry Contract
 *
 * MCK-030.2
 *
 * Defines registry boundaries for Agent identities.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - agent lifecycle management
 * - scheduling logic
 * - runtime mutation logic
 * - permission enforcement
 */


import type {
    AgentIdentityContract
} from "./AgentIdentityContract";



export interface AgentRegistryContract {


    /**
     * Immutable collection of registered agents
     */
    readonly agents: readonly AgentIdentityContract[];



    /**
     * Registry contract version
     */
    readonly version: string;



    /**
     * Registry creation timestamp
     */
    readonly createdAt: string;


}