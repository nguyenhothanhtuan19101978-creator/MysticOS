import type { AgentDomainRuntimeOrchestrationContract }
    from "./AgentDomainRuntimeOrchestrationContract";

import type { AgentDomainRuntimeOrchestrationPolicy }
    from "./AgentDomainRuntimeOrchestrationPolicy";

import type { AgentDomainRuntimeOrchestrationRequest }
    from "./AgentDomainRuntimeOrchestrationRequest";

import type { AgentDomainRuntimeOrchestrationResult }
    from "./AgentDomainRuntimeOrchestrationResult";

export class AgentDomainRuntimeOrchestrationEngine
    implements AgentDomainRuntimeOrchestrationContract {

    private readonly policy:
        AgentDomainRuntimeOrchestrationPolicy;

    constructor(
        policy: AgentDomainRuntimeOrchestrationPolicy,
    ) {

        this.policy = policy;

    }

    public orchestrate(
        request: AgentDomainRuntimeOrchestrationRequest,
    ): AgentDomainRuntimeOrchestrationResult {

        return {

            success: this.policy.evaluate(
                request.operation,
            ),

            timestamp: new Date().toISOString(),

        };

    }

}