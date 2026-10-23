import type { AgentDomainRuntimeOrchestrationRequest }
    from "./AgentDomainRuntimeOrchestrationRequest";

import type { AgentDomainRuntimeOrchestrationResult }
    from "./AgentDomainRuntimeOrchestrationResult";

export interface AgentDomainRuntimeOrchestrationContract {

    orchestrate(
        request: AgentDomainRuntimeOrchestrationRequest,
    ): AgentDomainRuntimeOrchestrationResult;

}