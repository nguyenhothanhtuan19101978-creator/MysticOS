import { AgentDomainRuntimeCoordinationFactory }
    from "./AgentDomainRuntimeCoordinationFactory";

import type { AgentDomainRuntimeCoordinationPolicy }
    from "./AgentDomainRuntimeCoordinationPolicy";

import { AgentDomainRuntimeCoordinationRuntimeFacade }
    from "./AgentDomainRuntimeCoordinationRuntimeFacade";

export class AgentDomainRuntimeCoordinationCompositionRoot {

    public compose(
        policy: AgentDomainRuntimeCoordinationPolicy,
    ): AgentDomainRuntimeCoordinationRuntimeFacade {

        const factory =
            new AgentDomainRuntimeCoordinationFactory();

        const engine =
            factory.create(policy);

        return new AgentDomainRuntimeCoordinationRuntimeFacade(
            engine,
        );

    }

}