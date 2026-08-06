import { AgentDomainRuntimeOrchestrationCompositionRoot }
    from "./AgentDomainRuntimeOrchestrationCompositionRoot";

import type { AgentDomainRuntimeOrchestrationEngine }
    from "./AgentDomainRuntimeOrchestrationEngine";

import type { AgentDomainRuntimeOrchestrationPolicy }
    from "./AgentDomainRuntimeOrchestrationPolicy";

export class AgentDomainRuntimeOrchestrationRuntimeFacade {

    private readonly engine:
        AgentDomainRuntimeOrchestrationEngine;

    constructor(
        policy: AgentDomainRuntimeOrchestrationPolicy,
    ) {

        this.engine =
            new AgentDomainRuntimeOrchestrationCompositionRoot()
                .create(policy);

    }

    public orchestrationEngine():
        AgentDomainRuntimeOrchestrationEngine {

        return this.engine;

    }

}