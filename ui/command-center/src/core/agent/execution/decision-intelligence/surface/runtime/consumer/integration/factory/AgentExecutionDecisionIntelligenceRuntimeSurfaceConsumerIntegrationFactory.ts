/**
 * MysticOS Agent Execution Decision Intelligence Runtime Surface Consumer Integration Factory
 *
 * MCK-051.7
 *
 * Creates readonly integration between
 * Runtime Surface Consumer Binding and
 * Command Center Consumer Integration.
 *
 * This factory MUST NOT contain:
 * - execution logic
 * - runtime invocation logic
 * - decision authority logic
 * - approval logic
 * - authorization logic
 * - mutation logic
 */

import type {
    AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerIntegrationContract
} from "../AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerIntegrationContract";

import type {
    AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerBindingContract
} from "../../AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerBindingContract";

import type {
    AgentExecutionDecisionIntelligenceCommandCenterConsumerIntegrationContract
} from "../../../../consumer/integration/AgentExecutionDecisionIntelligenceCommandCenterConsumerIntegrationContract";



export interface AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerIntegrationFactory {

    /**
     * Creates runtime surface consumer integration.
     */
    create(
        binding: AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerBindingContract,
        consumerIntegration: AgentExecutionDecisionIntelligenceCommandCenterConsumerIntegrationContract
    ): AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerIntegrationContract;

}