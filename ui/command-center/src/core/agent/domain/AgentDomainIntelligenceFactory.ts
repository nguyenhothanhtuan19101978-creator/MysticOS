import type { AgentDomainIntelligence } from "./AgentDomainIntelligence";

export interface AgentDomainIntelligenceFactory<
    TRequest,
    TResult,
> {
    create():
        AgentDomainIntelligence<
            TRequest,
            TResult
        >;
}