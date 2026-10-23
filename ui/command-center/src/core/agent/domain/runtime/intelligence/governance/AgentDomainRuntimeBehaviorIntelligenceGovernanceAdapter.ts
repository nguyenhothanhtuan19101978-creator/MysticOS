import type {
    AgentDomainRuntimeBehaviorIntelligenceGovernance
}
from "./AgentDomainRuntimeBehaviorIntelligenceGovernance";

import {
    AgentDomainRuntimeBehaviorIntelligenceGovernancePolicy
}
from "./AgentDomainRuntimeBehaviorIntelligenceGovernancePolicy";

import type {
    AgentDomainRuntimeBehaviorIntelligenceCommandResult
}
from "../command/AgentDomainRuntimeBehaviorIntelligenceCommandResult";


export class AgentDomainRuntimeBehaviorIntelligenceGovernanceAdapter
    implements AgentDomainRuntimeBehaviorIntelligenceGovernance {


    private readonly policy:
        AgentDomainRuntimeBehaviorIntelligenceGovernancePolicy;


    constructor() {

        this.policy =
            new AgentDomainRuntimeBehaviorIntelligenceGovernancePolicy();

    }


    public authorize(
        result:
            AgentDomainRuntimeBehaviorIntelligenceCommandResult,
    ):
        boolean {

        void result;

        return this.policy.authorize();

    }

}