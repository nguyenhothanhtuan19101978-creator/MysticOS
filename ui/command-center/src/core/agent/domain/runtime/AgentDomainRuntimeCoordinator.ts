import type { AgentDomainRegistry }
    from "../AgentDomainRegistry";

import type { AgentDomainLifecycleManager }
    from "../lifecycle/AgentDomainLifecycleManager";

export class AgentDomainRuntimeCoordinator {

    private readonly registry:
        AgentDomainRegistry;

    private readonly lifecycle:
        AgentDomainLifecycleManager;

    constructor(
        registry: AgentDomainRegistry,
        lifecycle: AgentDomainLifecycleManager,
    ) {

        this.registry = registry;
        this.lifecycle = lifecycle;

    }

    public registryService():
        AgentDomainRegistry {

        return this.registry;

    }

    public lifecycleManager():
        AgentDomainLifecycleManager {

        return this.lifecycle;

    }

}