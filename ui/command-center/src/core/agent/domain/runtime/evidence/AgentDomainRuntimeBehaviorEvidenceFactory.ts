import type {
    AgentDomainRuntimeBehaviorResult
}
from "../AgentDomainRuntimeBehaviorCoordinator";

import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "./AgentDomainRuntimeBehaviorEvidenceContract";


export class AgentDomainRuntimeBehaviorEvidenceFactory {


    public create(
        runtimeId: string,

        result:
            AgentDomainRuntimeBehaviorResult,

    ): AgentDomainRuntimeBehaviorEvidenceContract {


        return {

            evidenceId:
                crypto.randomUUID(),

            runtimeId,

            approved:
                result.approved,

            orchestrated:
                result.orchestrated,

            observed:
                result.observed,

            timestamp:
                result.timestamp,

        };

    }

}