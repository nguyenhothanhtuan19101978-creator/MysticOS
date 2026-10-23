import { AgentDomainRuntimeCoordinationEngine }
    from "./AgentDomainRuntimeCoordinationEngine";

import type { AgentDomainRuntimeCoordinationPolicy }
    from "./AgentDomainRuntimeCoordinationPolicy";

export class AgentDomainRuntimeCoordinationFactory {

    public create(
        policy: AgentDomainRuntimeCoordinationPolicy,
    ): AgentDomainRuntimeCoordinationEngine {

        return new AgentDomainRuntimeCoordinationEngine(
            policy,
        );

    }

}