import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "./AgentDomainRuntimeBehaviorEvidenceContract";


export interface AgentDomainRuntimeBehaviorEvidenceRepository {


    save(
        evidence:
            AgentDomainRuntimeBehaviorEvidenceContract,
    ): void;


    find(
        evidenceId:
            string,
    ):
        AgentDomainRuntimeBehaviorEvidenceContract
        | undefined;


    all():
        readonly AgentDomainRuntimeBehaviorEvidenceContract[];

}