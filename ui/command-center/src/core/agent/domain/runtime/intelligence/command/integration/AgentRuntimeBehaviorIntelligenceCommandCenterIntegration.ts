import type {
    AgentRuntimeBehaviorIntelligenceCommand
} from "../AgentRuntimeBehaviorIntelligenceCommand";

import {
    AgentRuntimeBehaviorIntelligenceCommandHandler
} from "../AgentRuntimeBehaviorIntelligenceCommandHandler";


export class AgentRuntimeBehaviorIntelligenceCommandCenterIntegration {

    private readonly handler:
        typeof AgentRuntimeBehaviorIntelligenceCommandHandler;


    constructor() {
        this.handler = AgentRuntimeBehaviorIntelligenceCommandHandler;
    }


    execute(
        command: AgentRuntimeBehaviorIntelligenceCommand
    ) {
        return this.handler.handle(command);
    }
}