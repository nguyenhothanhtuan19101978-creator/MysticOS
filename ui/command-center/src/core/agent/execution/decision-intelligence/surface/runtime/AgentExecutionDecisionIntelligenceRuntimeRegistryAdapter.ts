/**
 * MysticOS Agent Execution Decision Intelligence
 * Runtime Registry Adapter
 *
 * MCK-030.23
 *
 * Defines read-only boundary between
 * Decision Intelligence Command Center Surface
 * and Runtime Registry layer.
 *
 * MUST NOT contain:
 * - runtime execution logic
 * - scheduling logic
 * - mutation logic
 * - decision authority logic
 * - permission logic
 */



import type {
    AgentExecutionDecisionIntelligenceCommandCenterSurfaceRuntimeBindingContract
} from "../binding/AgentExecutionDecisionIntelligenceCommandCenterSurfaceRuntimeBindingContract";



export interface AgentExecutionDecisionIntelligenceRuntimeRegistryAdapter {


    /**
     * Runtime binding source
     */
    readonly binding:
        AgentExecutionDecisionIntelligenceCommandCenterSurfaceRuntimeBindingContract;



    /**
     * Runtime registry reference
     */
    readonly registryReference: string;



    /**
     * Adapter status
     */
    readonly status:
        | "CONNECTED"
        | "DISCONNECTED"
        | "UNKNOWN";



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Creation timestamp
     */
    readonly createdAt: string;

}