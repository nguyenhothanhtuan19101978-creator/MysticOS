import type {
    AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegration
}
from "../integration/AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegration";

import {
    AgentDomainRuntimeBehaviorIntelligenceGovernanceRuntimeFacade
}
from "./AgentDomainRuntimeBehaviorIntelligenceGovernanceRuntimeFacade";


export class AgentDomainRuntimeBehaviorIntelligenceGovernanceRuntimeFactory {


    public create(
        integration:
            AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegration,
    ):
        AgentDomainRuntimeBehaviorIntelligenceGovernanceRuntimeFacade {


        return new AgentDomainRuntimeBehaviorIntelligenceGovernanceRuntimeFacade(
            integration,
        );

    }

}