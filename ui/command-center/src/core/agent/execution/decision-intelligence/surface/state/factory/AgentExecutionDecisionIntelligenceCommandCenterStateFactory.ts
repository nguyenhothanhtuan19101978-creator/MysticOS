/**
 * MysticOS Agent Execution Decision Intelligence
 * Command Center State Factory
 *
 * MCK-030.16
 *
 * Creates read-only Command Center state.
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
} from "../../snapshot/AgentExecutionDecisionIntelligenceCommandCenterObservationSnapshot";


import type {
    AgentExecutionDecisionIntelligenceCommandCenterState
} from "../AgentExecutionDecisionIntelligenceCommandCenterState";



export class AgentExecutionDecisionIntelligenceCommandCenterStateFactory {


    static create(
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