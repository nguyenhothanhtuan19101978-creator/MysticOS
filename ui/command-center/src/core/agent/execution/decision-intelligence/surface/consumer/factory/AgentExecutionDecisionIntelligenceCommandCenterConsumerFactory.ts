/**
 * MysticOS Agent Execution Decision Intelligence
 * Command Center Consumer Factory
 *
 * MCK-030.18
 *
 * Creates read-only consumer projection
 * from command center state.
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
} from "../../state/AgentExecutionDecisionIntelligenceCommandCenterState";


import type {
    AgentExecutionDecisionIntelligenceCommandCenterConsumerContract
} from "../AgentExecutionDecisionIntelligenceCommandCenterConsumerContract";



export class AgentExecutionDecisionIntelligenceCommandCenterConsumerFactory {


    static create(
        state:
            AgentExecutionDecisionIntelligenceCommandCenterState
    ): AgentExecutionDecisionIntelligenceCommandCenterConsumerContract {


        return {

            state,

            consumerId:
                "COMMAND_CENTER_DECISION_INTELLIGENCE",

            version:
                "1.0",

            consumedAt:
                new Date().toISOString()

        };
    }
}