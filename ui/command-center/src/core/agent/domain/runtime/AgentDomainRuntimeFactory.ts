import type { AgentDomainRuntimeCoordinator }
    from "./AgentDomainRuntimeCoordinator";

import { AgentDomainRuntimeFacade }
    from "./AgentDomainRuntimeFacade";

export class AgentDomainRuntimeFactory {

    create(
        coordinator:
            AgentDomainRuntimeCoordinator,
    ): AgentDomainRuntimeFacade {

        return new AgentDomainRuntimeFacade(
            coordinator,
        );

    }

}