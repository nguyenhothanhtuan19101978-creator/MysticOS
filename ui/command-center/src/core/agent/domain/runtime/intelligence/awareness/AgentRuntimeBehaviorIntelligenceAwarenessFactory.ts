import {
    AgentRuntimeBehaviorIntelligenceAwarenessAdapter
} from "./AgentRuntimeBehaviorIntelligenceAwarenessAdapter";


export class AgentRuntimeBehaviorIntelligenceAwarenessFactory {

    static create():
        typeof AgentRuntimeBehaviorIntelligenceAwarenessAdapter {

        return AgentRuntimeBehaviorIntelligenceAwarenessAdapter;
    }
}