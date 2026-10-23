import {
    AgentRuntimeBehaviorIntelligenceReasoningAdapter
} from "./AgentRuntimeBehaviorIntelligenceReasoningAdapter";


export class AgentRuntimeBehaviorIntelligenceReasoningFactory {

    static create():
        typeof AgentRuntimeBehaviorIntelligenceReasoningAdapter {

        return AgentRuntimeBehaviorIntelligenceReasoningAdapter;
    }
}