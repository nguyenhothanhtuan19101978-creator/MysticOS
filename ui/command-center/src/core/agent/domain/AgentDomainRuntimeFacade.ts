import type { AgentDomainIntelligence } from "./AgentDomainIntelligence";

export class AgentDomainRuntimeFacade<
    TRequest,
    TResult,
> {

    private readonly intelligence:
        AgentDomainIntelligence<
            TRequest,
            TResult
        >;

    constructor(
        intelligence:
            AgentDomainIntelligence<
                TRequest,
                TResult
            >,
    ) {
        this.intelligence = intelligence;
    }

    execute(
        request: TRequest,
    ): TResult {

        return this.intelligence.execute(
            request,
        );

    }

}