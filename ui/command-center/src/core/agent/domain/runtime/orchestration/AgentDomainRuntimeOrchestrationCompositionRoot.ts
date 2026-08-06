import { AgentDomainRuntimeOrchestrationEngine }
    from "./AgentDomainRuntimeOrchestrationEngine";

import type { AgentDomainRuntimeOrchestrationPolicy }
    from "./AgentDomainRuntimeOrchestrationPolicy";

export class AgentDomainRuntimeOrchestrationCompositionRoot {

    public create(
        policy: AgentDomainRuntimeOrchestrationPolicy,
    ): AgentDomainRuntimeOrchestrationEngine {

        return new AgentDomainRuntimeOrchestrationEngine(
            policy,
        );

    }

}