import type {
    AgentDomainRuntimeBehaviorIntelligenceCommandAdapter
}
from "../AgentDomainRuntimeBehaviorIntelligenceCommandAdapter";

import type {
    AgentDomainRuntimeBehaviorIntelligenceCommandResult
}
from "../AgentDomainRuntimeBehaviorIntelligenceCommandResult";

import type {
    AgentDomainRuntimeBehaviorIntelligenceCommandIntegration
}
from "./AgentDomainRuntimeBehaviorIntelligenceCommandIntegration";


export class AgentDomainRuntimeBehaviorIntelligenceCommandIntegrationFactory
    implements AgentDomainRuntimeBehaviorIntelligenceCommandIntegration {


    private readonly command:
        AgentDomainRuntimeBehaviorIntelligenceCommandAdapter;


    constructor(
        command:
            AgentDomainRuntimeBehaviorIntelligenceCommandAdapter,
    ) {

        this.command = command;

    }


    public query():
        AgentDomainRuntimeBehaviorIntelligenceCommandResult {

        return this.command.execute();

    }

}