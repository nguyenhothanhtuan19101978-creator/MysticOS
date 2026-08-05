/**
 * MysticOS Agent Execution Decision Intelligence Runtime Surface Consumer Binding Contract
 *
 * MCK-051.4
 *
 * Defines readonly binding boundary between
 * Decision Intelligence Runtime Surface and Consumer Layer.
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
    AgentExecutionDecisionIntelligenceCommandCenterConsumerContract
} from "../../consumer/AgentExecutionDecisionIntelligenceCommandCenterConsumerContract";

import type {
    AgentExecutionDecisionIntelligenceRuntimeRegistrySurfaceBridge
} from "../bridge/AgentExecutionDecisionIntelligenceRuntimeRegistrySurfaceBridge";



export interface AgentExecutionDecisionIntelligenceRuntimeSurfaceConsumerBindingContract {


    /**
     * Runtime surface bridge source
     */
    readonly runtimeSurfaceBridge:
        AgentExecutionDecisionIntelligenceRuntimeRegistrySurfaceBridge;



    /**
     * Consumer destination
     */
    readonly consumer:
        AgentExecutionDecisionIntelligenceCommandCenterConsumerContract;



    /**
     * Binding identifier
     */
    readonly id: string;



    /**
     * Binding version
     */
    readonly version: string;



    /**
     * Binding creation timestamp
     */
    readonly createdAt: string;

}