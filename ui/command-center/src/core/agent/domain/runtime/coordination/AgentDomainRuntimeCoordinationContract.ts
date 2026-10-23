import type { AgentDomainRuntimeCoordinationRequest }
    from "./AgentDomainRuntimeCoordinationRequest";

import type { AgentDomainRuntimeCoordinationResult }
    from "./AgentDomainRuntimeCoordinationResult";

export interface AgentDomainRuntimeCoordinationContract {

    coordinate(
        request: AgentDomainRuntimeCoordinationRequest,
    ): AgentDomainRuntimeCoordinationResult;

}