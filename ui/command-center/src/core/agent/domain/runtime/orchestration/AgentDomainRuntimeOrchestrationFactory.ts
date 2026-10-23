import { AgentDomainRuntimeOrchestrationEngine }
    from "./AgentDomainRuntimeOrchestrationEngine";

import type { AgentDomainRuntimeOrchestrationPolicy }
    from "./AgentDomainRuntimeOrchestrationPolicy";

export class AgentDomainRuntimeOrchestrationFactory {

    public create(
        policy: AgentDomainRuntimeOrchestrationPolicy,
    ): AgentDomainRuntimeOrchestrationEngine {

        return new AgentDomainRuntimeOrchestrationEngine(
            policy,
        );

    }

}