import type {
    AgentDomainRuntimeBehaviorIntelligenceRuntimeFacade
}
from "../AgentDomainRuntimeBehaviorIntelligenceRuntimeFacade";

import type {
    AgentDomainRuntimeBehaviorIntelligenceCommand
}
from "./AgentDomainRuntimeBehaviorIntelligenceCommand";

import type {
    AgentDomainRuntimeBehaviorIntelligenceCommandResult
}
from "./AgentDomainRuntimeBehaviorIntelligenceCommandResult";


export class AgentDomainRuntimeBehaviorIntelligenceCommandAdapter
    implements AgentDomainRuntimeBehaviorIntelligenceCommand {


    private readonly facade:
        AgentDomainRuntimeBehaviorIntelligenceRuntimeFacade;


    constructor(
        facade:
            AgentDomainRuntimeBehaviorIntelligenceRuntimeFacade,
    ) {

        this.facade = facade;

    }


    public execute():
        AgentDomainRuntimeBehaviorIntelligenceCommandResult {


        return {

            snapshot:
                this.facade
                    .intelligenceSnapshot(),


            timestamp:
                new Date().toISOString(),

        };

    }

}