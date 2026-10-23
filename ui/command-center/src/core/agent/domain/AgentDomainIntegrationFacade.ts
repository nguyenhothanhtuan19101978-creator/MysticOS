import type { AgentDomainIntegrationContract } from "./AgentDomainIntegrationContract";

export interface AgentDomainIntegrationFacade<
    TRequest,
    TResult,
> extends AgentDomainIntegrationContract<
    TRequest,
    TResult
> {}