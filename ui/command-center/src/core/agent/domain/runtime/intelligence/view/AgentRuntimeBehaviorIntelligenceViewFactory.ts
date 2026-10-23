import {
    AgentRuntimeBehaviorIntelligenceViewAdapter
} from "./AgentRuntimeBehaviorIntelligenceViewAdapter";


export class AgentRuntimeBehaviorIntelligenceViewFactory {

    static create(): typeof AgentRuntimeBehaviorIntelligenceViewAdapter {

        return AgentRuntimeBehaviorIntelligenceViewAdapter;
    }
}