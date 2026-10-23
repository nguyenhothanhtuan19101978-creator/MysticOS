import type {
    AgentDomainRuntimeBehaviorIntelligenceCommandResult
}
from "../command/AgentDomainRuntimeBehaviorIntelligenceCommandResult";


export interface AgentDomainRuntimeBehaviorIntelligenceGovernance {


    authorize(
        result:
            AgentDomainRuntimeBehaviorIntelligenceCommandResult,
    ):
        boolean;

}