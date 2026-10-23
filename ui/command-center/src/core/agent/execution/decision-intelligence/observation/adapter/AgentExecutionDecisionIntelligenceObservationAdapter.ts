/**
 * MysticOS Agent Execution Decision Intelligence
 * Observation Adapter
 *
 * MCK-030.10
 *
 * Provides read-only bridge between
 * Decision Intelligence observation
 * and external surfaces.
 *
 * MUST NOT contain:
 * - execution logic
 * - decision authority
 * - governance mutation
 * - runtime invocation
 * - UI logic
 */


import type {
    AgentExecutionDecisionIntelligenceObservationProviderContract
} from "../AgentExecutionDecisionIntelligenceObservationProviderContract";



export interface AgentExecutionDecisionIntelligenceObservationAdapter {


    /**
     * Observation provider source
     */
    readonly provider:
        AgentExecutionDecisionIntelligenceObservationProviderContract;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Adapter creation timestamp
     */
    readonly createdAt: string;

}