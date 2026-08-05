/**
 * MysticOS Agent Execution Decision Intelligence
 * Command Center Surface Contract
 *
 * MCK-030.11
 *
 * Defines read-only data boundary
 * between Decision Intelligence observation
 * and Command Center surfaces.
 *
 * MUST NOT contain:
 * - execution logic
 * - decision authority
 * - governance mutation
 * - runtime invocation
 * - UI rendering logic
 */


import type {
    AgentExecutionDecisionIntelligenceObservationAdapter
} from "../observation/adapter/AgentExecutionDecisionIntelligenceObservationAdapter";



export interface AgentExecutionDecisionIntelligenceCommandCenterSurfaceContract {


    /**
     * Observation adapter source
     */
    readonly observation:
        AgentExecutionDecisionIntelligenceObservationAdapter;



    /**
     * Surface version
     */
    readonly version: string;



    /**
     * Surface creation timestamp
     */
    readonly createdAt: string;

}