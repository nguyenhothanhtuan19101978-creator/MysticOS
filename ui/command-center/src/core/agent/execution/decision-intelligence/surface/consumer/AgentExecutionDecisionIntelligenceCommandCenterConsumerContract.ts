/**
 * MysticOS Agent Execution Decision Intelligence
 * Command Center Consumer Contract
 *
 * MCK-030.17
 *
 * Defines read-only consumption boundary
 * for Command Center state.
 *
 * MUST NOT contain:
 * - UI rendering logic
 * - execution logic
 * - decision authority
 * - mutation logic
 * - runtime invocation
 */


import type {
    AgentExecutionDecisionIntelligenceCommandCenterState
} from "../state/AgentExecutionDecisionIntelligenceCommandCenterState";



export interface AgentExecutionDecisionIntelligenceCommandCenterConsumerContract {


    /**
     * Consumed command center state
     */
    readonly state:
        AgentExecutionDecisionIntelligenceCommandCenterState;



    /**
     * Consumer identifier
     */
    readonly consumerId: string;



    /**
     * Consumer version
     */
    readonly version: string;



    /**
     * Consumption timestamp
     */
    readonly consumedAt: string;

}