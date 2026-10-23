import type { AgentDomainRuntimeContext }
    from "./AgentDomainRuntimeContext";

export interface AgentDomainRuntimeContract {

    initialize(
        context: AgentDomainRuntimeContext,
    ): void;

}