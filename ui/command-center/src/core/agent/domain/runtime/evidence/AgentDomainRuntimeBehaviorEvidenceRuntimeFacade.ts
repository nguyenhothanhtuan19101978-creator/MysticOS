import type {
    AgentDomainRuntimeBehaviorEvidenceRepository
}
from "./AgentDomainRuntimeBehaviorEvidenceRepository";


export class AgentDomainRuntimeBehaviorEvidenceRuntimeFacade {


    private readonly repository:
        AgentDomainRuntimeBehaviorEvidenceRepository;


    constructor(
        repository:
            AgentDomainRuntimeBehaviorEvidenceRepository,
    ) {

        this.repository = repository;

    }


    public evidenceRepository():
        AgentDomainRuntimeBehaviorEvidenceRepository {

        return this.repository;

    }

}