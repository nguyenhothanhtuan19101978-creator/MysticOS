import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "../evidence/AgentDomainRuntimeBehaviorEvidenceContract";


import type {
    AgentDomainRuntimeBehaviorContextContract
}
from "./AgentDomainRuntimeBehaviorContextContract";


export class AgentDomainRuntimeBehaviorContextFactory {


    public create(
        evidence:
            AgentDomainRuntimeBehaviorEvidenceContract,
    ):
        AgentDomainRuntimeBehaviorContextContract {


        return {

            contextId:
                crypto.randomUUID(),


            runtimeId:
                evidence.runtimeId,


            evidenceId:
                evidence.evidenceId,


            approved:
                evidence.approved,


            orchestrated:
                evidence.orchestrated,


            observed:
                evidence.observed,


            createdAt:
                Date.now(),

        };

    }

}