import type {
    AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegration
}
from "../integration/AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegration";

import type {
    AgentDomainRuntimeBehaviorIntelligenceCommandResult
}
from "../../command/AgentDomainRuntimeBehaviorIntelligenceCommandResult";


export class AgentDomainRuntimeBehaviorIntelligenceGovernanceRuntimeFacade {


    private readonly integration:
        AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegration;


    constructor(
        integration:
            AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegration,
    ) {

        this.integration = integration;

    }


    public authorize(
        result:
            AgentDomainRuntimeBehaviorIntelligenceCommandResult,
    ):
        boolean {

        return this.integration.authorize(
            result,
        );

    }

}