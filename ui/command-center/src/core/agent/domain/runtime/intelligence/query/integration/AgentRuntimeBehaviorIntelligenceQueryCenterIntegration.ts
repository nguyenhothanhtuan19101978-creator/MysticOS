import type {
    AgentRuntimeBehaviorIntelligenceQuery
} from "../AgentRuntimeBehaviorIntelligenceQuery";

import {
    AgentRuntimeBehaviorIntelligenceQueryHandler
} from "../AgentRuntimeBehaviorIntelligenceQueryHandler";


export class AgentRuntimeBehaviorIntelligenceQueryCenterIntegration {

    private readonly handler:
        typeof AgentRuntimeBehaviorIntelligenceQueryHandler;


    constructor() {
        this.handler = AgentRuntimeBehaviorIntelligenceQueryHandler;
    }


    execute(
        query: AgentRuntimeBehaviorIntelligenceQuery
    ) {
        return this.handler.handle(query);
    }
}