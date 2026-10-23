import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "./AgentDomainRuntimeBehaviorEvidenceContract";


export class AgentDomainRuntimeBehaviorEvidenceSnapshot {

    private readonly evidence:
        AgentDomainRuntimeBehaviorEvidenceContract;


    constructor(
        evidence:
            AgentDomainRuntimeBehaviorEvidenceContract,
    ) {

        this.evidence = evidence;

    }


    public snapshot():
        AgentDomainRuntimeBehaviorEvidenceContract {

        return this.evidence;

    }

}