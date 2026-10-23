import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "../evidence/AgentDomainRuntimeBehaviorEvidenceContract";


export interface AgentDomainRuntimeBehaviorIntelligence {

    readonly totalEvidence:
        number;


    readonly approvedCount:
        number;


    readonly rejectedCount:
        number;


    readonly successRate:
        number;


    readonly latestEvidence:
        readonly AgentDomainRuntimeBehaviorEvidenceContract[];

}