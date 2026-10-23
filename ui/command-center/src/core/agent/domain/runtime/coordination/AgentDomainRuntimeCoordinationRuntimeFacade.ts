import type { AgentDomainRuntimeCoordinationEngine }
    from "./AgentDomainRuntimeCoordinationEngine";

import type { AgentDomainRuntimeCoordinationRequest }
    from "./AgentDomainRuntimeCoordinationRequest";

import type { AgentDomainRuntimeCoordinationResult }
    from "./AgentDomainRuntimeCoordinationResult";

export class AgentDomainRuntimeCoordinationRuntimeFacade {

    private readonly engine:
        AgentDomainRuntimeCoordinationEngine;

    constructor(
        engine: AgentDomainRuntimeCoordinationEngine,
    ) {

        this.engine = engine;

    }

    public coordinate(
        request: AgentDomainRuntimeCoordinationRequest,
    ): AgentDomainRuntimeCoordinationResult {

        return this.engine.coordinate(
            request,
        );

    }

}