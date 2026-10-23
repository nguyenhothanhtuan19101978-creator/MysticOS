import type {
    AgentRuntimeBehaviorIntelligenceObservation
} from "../observability/AgentRuntimeBehaviorIntelligenceObservation";

import type {
    AgentRuntimeBehaviorIntelligenceAwareness
} from "./AgentRuntimeBehaviorIntelligenceAwareness";


export class AgentRuntimeBehaviorIntelligenceAwarenessAdapter {

    static adapt(
        observation: AgentRuntimeBehaviorIntelligenceObservation
    ): AgentRuntimeBehaviorIntelligenceAwareness {

        return {
            agentId: observation.agentId,
            awarenessLevel: observation.intelligenceStatus,
            insight: observation.behaviorPattern,
            confidence: observation.confidence,
            generatedAt: observation.observedAt
        };
    }
}