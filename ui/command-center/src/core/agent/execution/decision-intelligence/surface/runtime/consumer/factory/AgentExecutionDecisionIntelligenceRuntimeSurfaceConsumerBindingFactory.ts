/**
 * MysticOS Agent Execution Decision Intelligence Runtime Surface Consumer Binding Factory
 *
 * MCK-051.5
 *
 * Creates readonly binding between
 * Runtime Surface and Consumer Layer.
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
    AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerBindingContract
} from "../AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerBindingContract";

import type {
    AgentExecutionDecisionIntelligenceRuntimeRegistrySurfaceBridge
} from "../../bridge/AgentExecutionDecisionIntelligenceRuntimeRegistrySurfaceBridge";

import type {
    AgentExecutionDecisionIntelligenceCommandCenterConsumerContract
} from "../../../consumer/AgentExecutionDecisionIntelligenceCommandCenterConsumerContract";



export interface AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerBindingFactory {


    /**
     * Creates runtime surface consumer binding
     */
    create(
        runtimeSurfaceBridge:
            AgentExecutionDecisionIntelligenceRuntimeRegistrySurfaceBridge,

        consumer:
            AgentExecutionDecisionIntelligenceCommandCenterConsumerContract
    ):
        AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerBindingContract;


}