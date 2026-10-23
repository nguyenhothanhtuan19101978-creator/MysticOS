import type {
    AgentDomainRuntimeBehaviorIntelligenceGovernanceRuntimeFacade
}
from "../governance/runtime/AgentDomainRuntimeBehaviorIntelligenceGovernanceRuntimeFacade";

import type {
    AgentDomainRuntimeBehaviorIntelligenceCommandResult
}
from "../command/AgentDomainRuntimeBehaviorIntelligenceCommandResult";

import type {
    AgentDomainRuntimeBehaviorIntelligenceSurface
}
from "./AgentDomainRuntimeBehaviorIntelligenceSurface";

import type {
    AgentDomainRuntimeBehaviorIntelligenceSurfaceSnapshot
}
from "./AgentDomainRuntimeBehaviorIntelligenceSurfaceSnapshot";


export class AgentDomainRuntimeBehaviorIntelligenceSurfaceAdapter
    implements AgentDomainRuntimeBehaviorIntelligenceSurface {


    private readonly governance:
        AgentDomainRuntimeBehaviorIntelligenceGovernanceRuntimeFacade;


    private readonly result:
        AgentDomainRuntimeBehaviorIntelligenceCommandResult;


    constructor(
        governance:
            AgentDomainRuntimeBehaviorIntelligenceGovernanceRuntimeFacade,

        result:
            AgentDomainRuntimeBehaviorIntelligenceCommandResult,
    ) {

        this.governance = governance;
        this.result = result;

    }


    public snapshot():
        AgentDomainRuntimeBehaviorIntelligenceSurfaceSnapshot {


        this.governance.authorize(
            this.result,
        );


        return {

            result:
                this.result,


            generatedAt:
                new Date().toISOString(),

        };

    }

}