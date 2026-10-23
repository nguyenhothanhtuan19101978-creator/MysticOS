import type {
    AgentDomainRuntimeBehaviorIntelligenceCommandResult
}
from "../../command/AgentDomainRuntimeBehaviorIntelligenceCommandResult";


export interface AgentDomainRuntimeBehaviorIntelligenceGovernanceIntegration {


    authorize(
        result:
            AgentDomainRuntimeBehaviorIntelligenceCommandResult,
    ):
        boolean;

}