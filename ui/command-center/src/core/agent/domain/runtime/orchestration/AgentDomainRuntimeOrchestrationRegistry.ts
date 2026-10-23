import type { AgentDomainRuntimeOrchestrationCoordinator }
    from "./AgentDomainRuntimeOrchestrationCoordinator";

export class AgentDomainRuntimeOrchestrationRegistry {

    private coordinator?:
        AgentDomainRuntimeOrchestrationCoordinator;

    public register(
        coordinator: AgentDomainRuntimeOrchestrationCoordinator,
    ): void {

        this.coordinator = coordinator;

    }

    public resolve():
        AgentDomainRuntimeOrchestrationCoordinator | undefined {

        return this.coordinator;

    }

}