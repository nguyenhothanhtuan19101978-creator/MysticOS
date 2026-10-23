import {
    AgentRuntimeBehaviorIntelligenceInsightAdapter
} from "./AgentRuntimeBehaviorIntelligenceInsightAdapter";


export class AgentRuntimeBehaviorIntelligenceInsightFactory {

    static create():
        typeof AgentRuntimeBehaviorIntelligenceInsightAdapter {

        return AgentRuntimeBehaviorIntelligenceInsightAdapter;
    }
}