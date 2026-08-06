import type { AgentDomainRuntimeCoordinator }
    from "./AgentDomainRuntimeCoordinator";

import type { AgentDomainRuntimeContext }
    from "./AgentDomainRuntimeContext";

export class AgentDomainRuntimeOrchestrator {

    private readonly coordinator:
        AgentDomainRuntimeCoordinator;

    constructor(
        coordinator: AgentDomainRuntimeCoordinator,
    ) {

        this.coordinator = coordinator;

    }

    orchestrate(
        _context: AgentDomainRuntimeContext,
    ): AgentDomainRuntimeCoordinator {

        return this.coordinator;

    }

}