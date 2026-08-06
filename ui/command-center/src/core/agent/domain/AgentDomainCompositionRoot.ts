import type { AgentDomainIntelligence } from "./AgentDomainIntelligence";
import type { AgentDomainIntelligenceFactory } from "./AgentDomainIntelligenceFactory";

export class AgentDomainCompositionRoot<
    TRequest,
    TResult,
> {

    private readonly factory:
        AgentDomainIntelligenceFactory<
            TRequest,
            TResult
        >;

    constructor(
        factory:
            AgentDomainIntelligenceFactory<
                TRequest,
                TResult
            >,
    ) {
        this.factory = factory;
    }

    build():
        AgentDomainIntelligence<
            TRequest,
            TResult
        > {

        return this.factory.create();

    }

}