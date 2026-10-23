export interface AgentDomainIntegrationContract<
    TRequest,
    TResult,
> {
    execute(
        request: TRequest,
    ): TResult;
}