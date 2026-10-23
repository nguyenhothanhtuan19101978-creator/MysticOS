import type {
    AgentRuntimeBehaviorIntelligenceQueryResult
} from "../query/AgentRuntimeBehaviorIntelligenceQueryHandler";

import type {
    AgentRuntimeBehaviorIntelligenceViewModel
} from "./AgentRuntimeBehaviorIntelligenceViewModel";


export class AgentRuntimeBehaviorIntelligenceViewAdapter {

    static adapt(
        result: AgentRuntimeBehaviorIntelligenceQueryResult
    ): AgentRuntimeBehaviorIntelligenceViewModel {

        return {
            agentId: result.agentId,
            behaviorPattern: "UNKNOWN",
            intelligenceStatus: result.status,
            confidence: 0,
            updatedAt: new Date().toISOString()
        };
    }
}