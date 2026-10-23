import type {
    AgentDomainRuntimeBehaviorEvidenceSurfaceAdapter
}
from "../evidence/surface/AgentDomainRuntimeBehaviorEvidenceSurfaceAdapter";

import {
    AgentDomainRuntimeBehaviorIntelligenceAdapter
}
from "./AgentDomainRuntimeBehaviorIntelligenceAdapter";

import {
    AgentDomainRuntimeBehaviorIntelligenceRuntimeFacade
}
from "./AgentDomainRuntimeBehaviorIntelligenceRuntimeFacade";


export class AgentDomainRuntimeBehaviorIntelligenceFactory {


    public create(
        surface:
            AgentDomainRuntimeBehaviorEvidenceSurfaceAdapter,
    ):
        AgentDomainRuntimeBehaviorIntelligenceRuntimeFacade {


        const adapter =
            new AgentDomainRuntimeBehaviorIntelligenceAdapter(
                surface,
            );


        return new AgentDomainRuntimeBehaviorIntelligenceRuntimeFacade(
            adapter,
        );

    }

}