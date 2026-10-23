import type { AgentDomainLifecycleManager }
    from "./AgentDomainLifecycleManager";

import type { AgentDomainLifecycleAdapter }
    from "./AgentDomainLifecycleAdapter";

export class AgentDomainLifecycleBridge {

    private readonly manager:
        AgentDomainLifecycleManager;


    constructor(
        manager:
            AgentDomainLifecycleManager,
    ) {
        this.manager = manager;
    }


    initialize(
        domainId: string,
        adapter:
            AgentDomainLifecycleAdapter,
    ): void {

        this.manager.initialize(
            domainId,
            adapter.lifecycle(),
        );

    }

}