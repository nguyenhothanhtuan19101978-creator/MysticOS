import {
    AgentRuntimeBehaviorIntelligenceDashboardAdapter
} from "./AgentRuntimeBehaviorIntelligenceDashboardAdapter";


export class AgentRuntimeBehaviorIntelligenceDashboardFactory {

    static create(): typeof AgentRuntimeBehaviorIntelligenceDashboardAdapter {

        return AgentRuntimeBehaviorIntelligenceDashboardAdapter;
    }
}