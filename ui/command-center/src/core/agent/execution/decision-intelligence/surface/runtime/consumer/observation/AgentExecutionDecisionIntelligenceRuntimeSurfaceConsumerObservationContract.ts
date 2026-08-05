/**
 * MysticOS Agent Execution Decision Intelligence Runtime Surface Consumer Observation Contract
 *
 * MCK-051.8
 *
 * Defines readonly observation boundary between
 * Runtime Surface Consumer Integration and
 * Runtime Observation Layer.
 *
 * This contract MUST NOT contain:
 * - execution logic
 * - runtime invocation logic
 * - decision authority logic
 * - approval logic
 * - authorization logic
 * - mutation logic
 */

import type {
    AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerIntegrationContract
} from "../integration/AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerIntegrationContract";

import type {
    AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot
} from "../../../snapshot/AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot";



export interface AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerObservationContract {

    /**
     * Runtime consumer integration source.
     */
    readonly integration:
        AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerIntegrationContract;

    /**
     * Observation snapshot destination.
     */
    readonly observation:
        AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot;

    /**
     * Observation identifier.
     */
    readonly id: string;

    /**
     * Contract version.
     */
    readonly version: string;

    /**
     * Creation timestamp.
     */
    readonly createdAt: string;

}