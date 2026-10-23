/**
 * MysticOS Agent Execution Decision Intelligence
 * Command Center Consumer Integration Contract
 *
 * MCK-030.19
 *
 * Defines read-only integration boundary
 * between Consumer Layer and Command Center Surface.
 *
 * MUST NOT contain:
 * - UI rendering logic
 * - execution logic
 * - decision authority
 * - mutation logic
 * - runtime invocation
 */


import type {
    AgentExecutionDecisionIntelligenceCommandCenterConsumerContract
} from "../AgentExecutionDecisionIntelligenceCommandCenterConsumerContract";



export interface AgentExecutionDecisionIntelligenceCommandCenterConsumerIntegrationContract {


    /**
     * Consumer source
     */
    readonly consumer:
        AgentExecutionDecisionIntelligenceCommandCenterConsumerContract;



    /**
     * Integration identifier
     */
    readonly integrationId: string;



    /**
     * Integration version
     */
    readonly version: string;



    /**
     * Integration timestamp
     */
    readonly integratedAt: string;

}