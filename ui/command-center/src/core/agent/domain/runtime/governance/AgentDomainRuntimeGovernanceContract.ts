import type { AgentDomainRuntimeContext }
    from "../AgentDomainRuntimeContext";

export interface AgentDomainRuntimeGovernanceContract {

    evaluate(
        context: AgentDomainRuntimeContext,
    ): boolean;

}