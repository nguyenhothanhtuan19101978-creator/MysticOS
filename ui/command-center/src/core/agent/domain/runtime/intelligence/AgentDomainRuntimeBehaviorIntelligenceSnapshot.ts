import type {
    AgentDomainRuntimeBehaviorIntelligence
}
from "./AgentDomainRuntimeBehaviorIntelligence";

import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "../evidence/AgentDomainRuntimeBehaviorEvidenceContract";


export class AgentDomainRuntimeBehaviorIntelligenceSnapshot
    implements AgentDomainRuntimeBehaviorIntelligence {


    public readonly totalEvidence:
        number;


    public readonly approvedCount:
        number;


    public readonly rejectedCount:
        number;


    public readonly successRate:
        number;


    public readonly latestEvidence:
        readonly AgentDomainRuntimeBehaviorEvidenceContract[];


    constructor(
        totalEvidence: number,

        approvedCount: number,

        rejectedCount: number,

        successRate: number,

        latestEvidence:
            readonly AgentDomainRuntimeBehaviorEvidenceContract[],
    ) {

        this.totalEvidence = totalEvidence;

        this.approvedCount = approvedCount;

        this.rejectedCount = rejectedCount;

        this.successRate = successRate;

        this.latestEvidence = latestEvidence;

    }

}