import type {
    AgentDomainRuntimeBehaviorEvidenceRepository
}
from "../AgentDomainRuntimeBehaviorEvidenceRepository";

import {
    AgentDomainRuntimeBehaviorEvidenceSurfaceSnapshot
}
from "./AgentDomainRuntimeBehaviorEvidenceSurfaceSnapshot";


export class AgentDomainRuntimeBehaviorEvidenceSurfaceAdapter {


    private readonly repository:
        AgentDomainRuntimeBehaviorEvidenceRepository;


    constructor(
        repository:
            AgentDomainRuntimeBehaviorEvidenceRepository,
    ) {

        this.repository = repository;

    }


    public snapshot():
        AgentDomainRuntimeBehaviorEvidenceSurfaceSnapshot {


        return new AgentDomainRuntimeBehaviorEvidenceSurfaceSnapshot(
            this.repository.all(),
        );

    }

}