import type {
    AgentDomainRuntimeBehaviorResult
}
from "../AgentDomainRuntimeBehaviorCoordinator";

import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "./AgentDomainRuntimeBehaviorEvidenceContract";


export interface AgentDomainRuntimeBehaviorEvidenceIntegration {


    capture(
        runtimeId: string,

        result:
            AgentDomainRuntimeBehaviorResult,

    ):
        AgentDomainRuntimeBehaviorEvidenceContract;


}