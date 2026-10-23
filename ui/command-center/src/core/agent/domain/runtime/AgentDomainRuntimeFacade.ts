import type { AgentDomainRuntimeCoordinator }
    from "./AgentDomainRuntimeCoordinator";

export class AgentDomainRuntimeFacade {

    private readonly coordinator:
        AgentDomainRuntimeCoordinator;

    constructor(
        coordinator:
            AgentDomainRuntimeCoordinator,
    ) {

        this.coordinator = coordinator;

    }

    public runtime():
        AgentDomainRuntimeCoordinator {

        return this.coordinator;

    }

}