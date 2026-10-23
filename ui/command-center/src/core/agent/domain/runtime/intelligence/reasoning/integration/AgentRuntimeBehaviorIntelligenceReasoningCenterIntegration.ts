import type {
    AgentRuntimeBehaviorIntelligenceInsight
} from "../../insight/AgentRuntimeBehaviorIntelligenceInsight";

import {
    AgentRuntimeBehaviorIntelligenceReasoningFactory
} from "../AgentRuntimeBehaviorIntelligenceReasoningFactory";


export class AgentRuntimeBehaviorIntelligenceReasoningCenterIntegration {

    static integrate(
        insight: AgentRuntimeBehaviorIntelligenceInsight
    ) {

        const adapter =
            AgentRuntimeBehaviorIntelligenceReasoningFactory.create();

        return adapter.adapt(insight);
    }
}