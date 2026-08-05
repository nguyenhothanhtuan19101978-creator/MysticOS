/**
 * MysticOS Agent Runtime Contract
 *
 * MCK-031.1
 *
 * Defines runtime presence boundary
 * for an Agent.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - autonomous behavior
 * - scheduling logic
 * - mutation logic
 * - decision logic
 */


import type {
    AgentIdentityContract
} from "../AgentIdentityContract";



export type AgentRuntimeState =
    | "REGISTERED"
    | "OBSERVED"
    | "AVAILABLE"
    | "SUSPENDED";



export interface AgentRuntimeContract {


    /**
     * Runtime identity reference
     */
    readonly identity: AgentIdentityContract;



    /**
     * Current runtime state observation
     */
    readonly state: AgentRuntimeState;



    /**
     * Runtime contract version
     */
    readonly version: string;



    /**
     * Runtime creation timestamp
     */
    readonly createdAt: string;

}