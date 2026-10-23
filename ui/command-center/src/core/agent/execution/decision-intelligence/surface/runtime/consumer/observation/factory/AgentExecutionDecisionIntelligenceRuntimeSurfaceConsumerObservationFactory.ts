/**
 * MysticOS Agent Execution Decision Intelligence Runtime Surface Consumer Observation Factory
 *
 * MCK-051.9
 *
 * Creates readonly observation boundary between
 * Runtime Surface Consumer Integration and
 * Command Center Observation Snapshot.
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
    AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerObservationContract
} from "../AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerObservationContract";

import type {
    AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerIntegrationContract
} from "../../integration/AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerIntegrationContract";

import type {
    AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot
} from "../../../../snapshot/AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot";



export interface AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerObservationFactory {

    /**
     * Creates runtime surface consumer observation.
     */
    create(
        integration: AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerIntegrationContract,
        observation: AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot
    ): AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerObservationContract;

}