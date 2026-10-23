import {
    AgentRuntimeBehaviorIntelligenceCommandHandler
} from "./AgentRuntimeBehaviorIntelligenceCommandHandler";


export class AgentRuntimeBehaviorIntelligenceCommandFactory {

    static create(): AgentRuntimeBehaviorIntelligenceCommandHandler {

        return new AgentRuntimeBehaviorIntelligenceCommandHandler();
    }
}