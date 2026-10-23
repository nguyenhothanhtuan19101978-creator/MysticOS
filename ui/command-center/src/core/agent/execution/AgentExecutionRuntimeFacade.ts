import type { AgentExecutionIntelligence } from "./AgentExecutionIntelligence";
import type { AgentExecutionPlan } from "./AgentExecutionPlan";

export class AgentExecutionRuntimeFacade {

    private readonly intelligence:
        AgentExecutionIntelligence;

    constructor(
        intelligence: AgentExecutionIntelligence,
    ) {
        this.intelligence = intelligence;
    }

    createPlan(): AgentExecutionPlan {

        return this.intelligence.createPlan();

    }

}