import type {
    AgentRuntimeBehaviorIntelligenceDashboardSurface
} from "../dashboard/AgentRuntimeBehaviorIntelligenceDashboardSurface";

import type {
    AgentRuntimeBehaviorIntelligenceObservation
} from "./AgentRuntimeBehaviorIntelligenceObservation";


export class AgentRuntimeBehaviorIntelligenceObservationAdapter {

    static adapt(
        surface: AgentRuntimeBehaviorIntelligenceDashboardSurface
    ): AgentRuntimeBehaviorIntelligenceObservation {

        return {
            agentId: surface.agentId,
            intelligenceStatus: surface.intelligenceStatus,
            behaviorPattern: surface.behaviorPattern,
            confidence: surface.confidence,
            observedAt: surface.lastUpdated
        };
    }
}