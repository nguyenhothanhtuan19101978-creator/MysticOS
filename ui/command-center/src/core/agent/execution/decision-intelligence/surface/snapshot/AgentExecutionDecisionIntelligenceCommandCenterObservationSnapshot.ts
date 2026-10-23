/**
 * MysticOS Agent Execution Decision Intelligence
 * Command Center Observation Snapshot
 *
 * MCK-030.13
 *
 * Defines read-only observation state
 * exposed to Command Center surfaces.
 *
 * MUST NOT contain:
 * - execution logic
 * - decision authority
 * - governance mutation
 * - runtime invocation
 * - UI rendering logic
 */


import type {
    AgentExecutionDecisionIntelligenceCommandCenterSurfaceContract
} from "../AgentExecutionDecisionIntelligenceCommandCenterSurfaceContract";



export interface AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot {


    /**
     * Command Center surface source
     */
    readonly surface:
        AgentExecutionDecisionIntelligenceCommandCenterSurfaceContract;



    /**
     * Observation status
     */
    readonly status:
        | "AVAILABLE"
        | "UNKNOWN";



    /**
     * Snapshot version
     */
    readonly version: string;



    /**
     * Snapshot creation timestamp
     */
    readonly createdAt: string;

}