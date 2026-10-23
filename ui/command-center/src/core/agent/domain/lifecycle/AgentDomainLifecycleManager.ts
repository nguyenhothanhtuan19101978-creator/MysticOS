import type { AgentDomainLifecycle } from "./AgentDomainLifecycle";
import type { AgentDomainLifecycleRegistry } from "./AgentDomainLifecycleRegistry";
import type { AgentDomainLifecycleSnapshot } from "./AgentDomainLifecycleSnapshot";

export class AgentDomainLifecycleManager {

    private readonly registry: AgentDomainLifecycleRegistry;

    constructor(
        registry: AgentDomainLifecycleRegistry,
    ) {
        this.registry = registry;
    }

    initialize(
        domainId: string,
        lifecycle: AgentDomainLifecycle,
    ): void {

        lifecycle.initialize();

        this.registry.register({
            domainId,
            state: "INITIALIZED",
            timestamp: new Date().toISOString(),
        });

    }

    start(
        domainId: string,
        lifecycle: AgentDomainLifecycle,
    ): void {

        lifecycle.start();

        this.registry.register({
            domainId,
            state: "STARTED",
            timestamp: new Date().toISOString(),
        });

    }

    stop(
        domainId: string,
        lifecycle: AgentDomainLifecycle,
    ): void {

        lifecycle.stop();

        this.registry.register({
            domainId,
            state: "STOPPED",
            timestamp: new Date().toISOString(),
        });

    }

    latest(
        domainId: string,
    ): AgentDomainLifecycleSnapshot | undefined {

        return this.registry.get(domainId);

    }

}