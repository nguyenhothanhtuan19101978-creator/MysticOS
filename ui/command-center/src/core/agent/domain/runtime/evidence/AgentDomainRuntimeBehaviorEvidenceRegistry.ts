import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "./AgentDomainRuntimeBehaviorEvidenceContract";

import type {
    AgentDomainRuntimeBehaviorEvidenceRepository
}
from "./AgentDomainRuntimeBehaviorEvidenceRepository";


export class AgentDomainRuntimeBehaviorEvidenceRegistry
    implements AgentDomainRuntimeBehaviorEvidenceRepository {


    private readonly records:
        Map<string, AgentDomainRuntimeBehaviorEvidenceContract>;


    constructor() {

        this.records =
            new Map<
                string,
                AgentDomainRuntimeBehaviorEvidenceContract
            >();

    }


    public save(
        evidence:
            AgentDomainRuntimeBehaviorEvidenceContract,
    ): void {

        this.records.set(
            evidence.evidenceId,
            evidence,
        );

    }


    public find(
        evidenceId:
            string,
    ):
        AgentDomainRuntimeBehaviorEvidenceContract
        | undefined {

        return this.records.get(
            evidenceId,
        );

    }


    public all():
        readonly AgentDomainRuntimeBehaviorEvidenceContract[] {

        return Array.from(
            this.records.values(),
        );

    }

}