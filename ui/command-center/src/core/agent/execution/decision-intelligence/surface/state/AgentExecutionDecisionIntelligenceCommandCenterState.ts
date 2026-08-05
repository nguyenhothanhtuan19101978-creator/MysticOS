/**
 * MysticOS Agent Execution Decision Intelligence
 * Command Center State
 *
 * MCK-030.15
 *
 * Defines read-only state exposed
 * to Command Center consumers.
 *
 * MUST NOT contain:
 * - execution logic
 * - decision authority
 * - governance mutation
 * - runtime invocation
 * - UI rendering logic
 */


import type {
    AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot
} from "../snapshot/AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot";



export interface AgentExecutionDecisionIntelligenceCommandCenterState {


    /**
     * Source observation snapshot
     */
    readonly snapshot:
        AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot;



    /**
     * State availability
     */
    readonly status:
        | "READY"
        | "UNKNOWN";



    /**
     * State version
     */
    readonly version: string;



    /**
     * State creation timestamp
     */
    readonly createdAt: string;

}