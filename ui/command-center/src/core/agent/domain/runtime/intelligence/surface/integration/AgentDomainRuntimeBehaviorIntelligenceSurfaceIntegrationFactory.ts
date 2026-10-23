import type {
    AgentDomainRuntimeBehaviorIntelligenceSurface
}
from "../AgentDomainRuntimeBehaviorIntelligenceSurface";

import type {
    AgentDomainRuntimeBehaviorIntelligenceSurfaceSnapshot
}
from "../AgentDomainRuntimeBehaviorIntelligenceSurfaceSnapshot";

import type {
    AgentDomainRuntimeBehaviorIntelligenceSurfaceIntegration
}
from "./AgentDomainRuntimeBehaviorIntelligenceSurfaceIntegration";


export class AgentDomainRuntimeBehaviorIntelligenceSurfaceIntegrationFactory
    implements AgentDomainRuntimeBehaviorIntelligenceSurfaceIntegration {


    private readonly surface:
        AgentDomainRuntimeBehaviorIntelligenceSurface;


    constructor(
        surface:
            AgentDomainRuntimeBehaviorIntelligenceSurface,
    ) {

        this.surface = surface;

    }


    public snapshot():
        AgentDomainRuntimeBehaviorIntelligenceSurfaceSnapshot {

        return this.surface.snapshot();

    }

}
