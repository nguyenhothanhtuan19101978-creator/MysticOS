export interface AgentDomainIntelligence<
    TRequest,
    TResult,
> {
    execute(
        request: TRequest,
    ): TResult;
}