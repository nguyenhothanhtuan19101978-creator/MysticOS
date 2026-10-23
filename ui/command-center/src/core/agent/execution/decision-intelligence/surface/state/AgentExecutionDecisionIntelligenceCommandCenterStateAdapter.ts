/**
 * MysticOS Agent Execution Decision Intelligence
 * Command Center State Adapter
 *
 * MCK-030.15
 *
 * Maps observation snapshots into
 * read-only command center state.
 *
 * MUST NOT contain:
 * - mutation logic
 * - execution logic
 * - authority logic
 */


import type {
    AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot
} from "../snapshot/AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot";


import type {
    AgentExecutionDecisionIntelligenceCommandCenterState
} from "./AgentExecutionDecisionIntelligenceCommandCenterState";



export class AgentExecutionDecisionIntelligenceCommandCenterStateAdapter {


    static fromSnapshot(
        snapshot:
            AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot
    ): AgentExecutionDecisionIntelligenceCommandCenterState {


        return {

            snapshot,

            status:
                snapshot.status === "AVAILABLE"
                    ? "READY"
                    : "UNKNOWN",

            version: "1.0",

            createdAt: new Date().toISOString()

        };
    }
}