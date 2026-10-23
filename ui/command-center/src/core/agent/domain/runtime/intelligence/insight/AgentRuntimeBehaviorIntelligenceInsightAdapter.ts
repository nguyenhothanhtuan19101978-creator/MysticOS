import type {
    AgentRuntimeBehaviorIntelligenceAwareness
} from "../awareness/AgentRuntimeBehaviorIntelligenceAwareness";

import type {
    AgentRuntimeBehaviorIntelligenceInsight
} from "./AgentRuntimeBehaviorIntelligenceInsight";


export class AgentRuntimeBehaviorIntelligenceInsightAdapter {

    static adapt(
        awareness: AgentRuntimeBehaviorIntelligenceAwareness
    ): AgentRuntimeBehaviorIntelligenceInsight {

        return {
            agentId: awareness.agentId,
            insightType: awareness.awarenessLevel,
            summary: awareness.insight,
            confidence: awareness.confidence,
            createdAt: awareness.generatedAt
        };
    }
}