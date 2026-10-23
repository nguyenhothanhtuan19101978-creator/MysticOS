/**
 * MysticOS Agent Execution Decision Intelligence Runtime Surface Consumer Integration Contract
 *
 * MCK-051.6
 *
 * Defines readonly integration boundary between
 * Runtime Surface Consumer Binding and Consumer Integration Layer.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - runtime invocation logic
 * - decision authority logic
 * - approval logic
 * - authorization logic
 * - permission escalation logic
 * - mutation logic
 */


import type {
    AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerBindingContract
} from "../AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerBindingContract";

import type {
    AgentExecutionDecisionIntelligenceCommandCenterConsumerIntegrationContract
} from "../../../consumer/integration/AgentExecutionDecisionIntelligenceCommandCenterConsumerIntegrationContract";



export interface AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerIntegrationContract {


    /**
     * Runtime surface consumer binding source
     */
    readonly binding:
        AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerBindingContract;



    /**
     * Consumer integration destination
     */
    readonly consumerIntegration:
        AgentExecutionDecisionIntelligenceCommandCenterConsumerIntegrationContract;



    /**
     * Integration identifier
     */
    readonly id: string;



    /**
     * Integration version
     */
    readonly version: string;



    /**
     * Integration creation timestamp
     */
    readonly createdAt: string;

}