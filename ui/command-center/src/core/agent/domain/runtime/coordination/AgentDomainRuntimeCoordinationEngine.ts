import type { AgentDomainRuntimeCoordinationContract }
    from "./AgentDomainRuntimeCoordinationContract";

import type { AgentDomainRuntimeCoordinationPolicy }
    from "./AgentDomainRuntimeCoordinationPolicy";

import type { AgentDomainRuntimeCoordinationRequest }
    from "./AgentDomainRuntimeCoordinationRequest";

import type { AgentDomainRuntimeCoordinationResult }
    from "./AgentDomainRuntimeCoordinationResult";

export class AgentDomainRuntimeCoordinationEngine
    implements AgentDomainRuntimeCoordinationContract {

    private readonly policy:
        AgentDomainRuntimeCoordinationPolicy;

    constructor(
        policy: AgentDomainRuntimeCoordinationPolicy,
    ) {

        this.policy = policy;

    }

    public coordinate(
        request: AgentDomainRuntimeCoordinationRequest,
    ): AgentDomainRuntimeCoordinationResult {

        return {

            success: this.policy.evaluate(
                request.operation,
            ),

            timestamp: new Date().toISOString(),

        };

    }

}