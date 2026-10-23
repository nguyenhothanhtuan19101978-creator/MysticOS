import type {
    AgentRuntimeBehaviorIntelligenceAwareness
} from "../../awareness/AgentRuntimeBehaviorIntelligenceAwareness";

import {
    AgentRuntimeBehaviorIntelligenceInsightFactory
} from "../AgentRuntimeBehaviorIntelligenceInsightFactory";


export class AgentRuntimeBehaviorIntelligenceInsightCenterIntegration {

    static integrate(
        awareness: AgentRuntimeBehaviorIntelligenceAwareness
    ) {
        const adapter =
            AgentRuntimeBehaviorIntelligenceInsightFactory.create();

        return adapter.adapt(awareness);
    }
}