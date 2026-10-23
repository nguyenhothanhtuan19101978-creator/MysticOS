import type {
    AgentRuntimeBehaviorIntelligenceInsight
} from "../insight/AgentRuntimeBehaviorIntelligenceInsight";

import type {
    AgentRuntimeBehaviorIntelligenceReasoning
} from "./AgentRuntimeBehaviorIntelligenceReasoning";


export class AgentRuntimeBehaviorIntelligenceReasoningAdapter {

    static adapt(
        insight: AgentRuntimeBehaviorIntelligenceInsight
    ): AgentRuntimeBehaviorIntelligenceReasoning {

        return {
            agentId: insight.agentId,
            reasoningType: insight.insightType,
            explanation: insight.summary,
            confidence: insight.confidence,
            generatedAt: insight.createdAt
        };
    }
}