/**
 * MysticOS Agent Execution Decision Intelligence
 * Runtime Registry Integration Contract
 *
 * MCK-030.25
 *
 * Defines read-only integration boundary
 * between Runtime Registry Adapter
 * and MysticOS Runtime Registry.
 *
 * MUST NOT contain:
 * - execution logic
 * - runtime mutation
 * - scheduling logic
 * - authorization logic
 * - decision authority
 */


import type {
    AgentExecutionDecisionIntelligenceRuntimeRegistryAdapter
} from "../AgentExecutionDecisionIntelligenceRuntimeRegistryAdapter";



export interface AgentExecutionDecisionIntelligenceRuntimeRegistryIntegrationContract {


    /**
     * Runtime registry adapter source
     */
    readonly adapter:
        AgentExecutionDecisionIntelligenceRuntimeRegistryAdapter;



    /**
     * Runtime registry identity
     */
    readonly runtimeRegistryId: string;



    /**
     * Integration status
     */
    readonly status:
        | "ACTIVE"
        | "INACTIVE"
        | "UNKNOWN";



    /**
     * Integration version
     */
    readonly version: string;



    /**
     * Integration creation timestamp
     */
    readonly createdAt: string;

}