import type {
    AgentRuntimeBehaviorIntelligenceViewModel
} from "../view/AgentRuntimeBehaviorIntelligenceViewModel";

import type {
    AgentRuntimeBehaviorIntelligenceDashboardSurface
} from "./AgentRuntimeBehaviorIntelligenceDashboardSurface";


export class AgentRuntimeBehaviorIntelligenceDashboardAdapter {

    static adapt(
        viewModel: AgentRuntimeBehaviorIntelligenceViewModel
    ): AgentRuntimeBehaviorIntelligenceDashboardSurface {

        return {
            agentId: viewModel.agentId,
            intelligenceStatus: viewModel.intelligenceStatus,
            behaviorPattern: viewModel.behaviorPattern,
            confidence: viewModel.confidence,
            lastUpdated: viewModel.updatedAt
        };
    }
}