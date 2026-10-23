import type {
    AgentDomainRuntimeBehaviorIntelligenceAdapter
}
from "./AgentDomainRuntimeBehaviorIntelligenceAdapter";

import type {
    AgentDomainRuntimeBehaviorIntelligenceSnapshot
}
from "./AgentDomainRuntimeBehaviorIntelligenceSnapshot";


export class AgentDomainRuntimeBehaviorIntelligenceRuntimeFacade {


    private readonly adapter:
        AgentDomainRuntimeBehaviorIntelligenceAdapter;


    constructor(
        adapter:
            AgentDomainRuntimeBehaviorIntelligenceAdapter,
    ) {

        this.adapter = adapter;

    }


    public intelligenceSnapshot():
        AgentDomainRuntimeBehaviorIntelligenceSnapshot {

        return this.adapter.snapshot();

    }

}