import type { AgentExecutionIntelligence } from "./AgentExecutionIntelligence";
import type { AgentExecutionIntelligenceFactory } from "./AgentExecutionIntelligenceFactory";

export class AgentExecutionCompositionRoot {

    private readonly factory:
        AgentExecutionIntelligenceFactory;

    constructor(
        factory: AgentExecutionIntelligenceFactory,
    ) {
        this.factory = factory;
    }

    build(): AgentExecutionIntelligence {

        return this.factory.create();

    }

}