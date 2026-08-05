/**
 * MysticOS Agent Execution Decision Intelligence
 * Command Center Surface Runtime Binding Contract
 *
 * MCK-030.21
 *
 * Defines read-only runtime binding boundary
 * between Command Center Surface and Runtime Registry.
 *
 * MUST NOT contain:
 * - runtime execution logic
 * - agent decision authority
 * - mutation logic
 * - permission logic
 * - UI rendering logic
 */


import type {
    AgentExecutionDecisionIntelligenceCommandCenterConsumerIntegrationContract
} from "../consumer/integration/AgentExecutionDecisionIntelligenceCommandCenterConsumerIntegrationContract";



export interface AgentExecutionDecisionIntelligenceCommandCenterSurfaceRuntimeBindingContract {


    /**
     * Consumer integration source
     */
    readonly integration:
        AgentExecutionDecisionIntelligenceCommandCenterConsumerIntegrationContract;



    /**
     * Runtime binding identifier
     */
    readonly bindingId: string;



    /**
     * Binding status
     */
    readonly status:
        | "BOUND"
        | "UNBOUND"
        | "UNKNOWN";



    /**
     * Binding version
     */
    readonly version: string;



    /**
     * Binding timestamp
     */
    readonly boundAt: string;

}