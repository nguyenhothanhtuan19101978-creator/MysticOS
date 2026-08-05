/**
 * MysticOS Agent Execution Decision Intelligence
 * Runtime Registry Surface Bridge
 *
 * MCK-030.27
 *
 * Defines read-only bridge between
 * Runtime Registry Integration
 * and Decision Intelligence Surface.
 *
 * MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - runtime control
 * - authorization logic
 * - decision authority
 */


import type {
    AgentExecutionDecisionIntelligenceRuntimeRegistryIntegrationContract
} from "../integration/AgentExecutionDecisionIntelligenceRuntimeRegistryIntegrationContract";



export interface AgentExecutionDecisionIntelligenceRuntimeRegistrySurfaceBridge {


    /**
     * Runtime registry integration source
     */
    readonly integration:
        AgentExecutionDecisionIntelligenceRuntimeRegistryIntegrationContract;



    /**
     * Surface bridge identity
     */
    readonly bridgeId: string;



    /**
     * Bridge state
     */
    readonly state:
        | "READY"
        | "WAITING"
        | "UNKNOWN";



    /**
     * Bridge version
     */
    readonly version: string;



    /**
     * Creation timestamp
     */
    readonly createdAt: string;

}