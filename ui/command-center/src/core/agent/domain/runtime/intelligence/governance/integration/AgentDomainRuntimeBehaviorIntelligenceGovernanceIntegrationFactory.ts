import type {
    AgentDomainRuntimeBehaviorIntelligenceCommandResult
}
from "../../command/AgentDomainRuntimeBehaviorIntelligenceCommandResult";

import type {
    AgentDomainRuntimeBehaviorIntelligenceGovernanceAdapter
}
from "../AgentDomainRuntimeBehaviorIntelligenceGovernanceAdapter";

import type {
    AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegration
}
from "./AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegration";


export class AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegrationFactory
    implements AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegration {


    private readonly governance:
        AgentDomainRuntimeBehaviorIntelligenceGovernanceAdapter;


    constructor(
        governance:
            AgentDomainRuntimeBehaviorIntelligenceGovernanceAdapter,
    ) {

        this.governance = governance;

    }


    public authorize(
        result:
            AgentDomainRuntimeBehaviorIntelligenceCommandResult,
    ):
        boolean {

        return this.governance.authorize(
            result,
        );

    }

}