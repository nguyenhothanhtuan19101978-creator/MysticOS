import type { AgentDomainRuntimeOrchestrationEngine }
    from "./AgentDomainRuntimeOrchestrationEngine";

export class AgentDomainRuntimeOrchestrationCoordinator {

    private readonly engine:
        AgentDomainRuntimeOrchestrationEngine;

    constructor(
        engine: AgentDomainRuntimeOrchestrationEngine,
    ) {

        this.engine = engine;

    }

    public orchestrationEngine():
        AgentDomainRuntimeOrchestrationEngine {

        return this.engine;

    }

}