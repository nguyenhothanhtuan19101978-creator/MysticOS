import type {
    AgentDomainRuntimeBehaviorEvidenceSurface
}
from "./AgentDomainRuntimeBehaviorEvidenceSurface";

import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "../AgentDomainRuntimeBehaviorEvidenceContract";


export class AgentDomainRuntimeBehaviorEvidenceSurfaceSnapshot
    implements AgentDomainRuntimeBehaviorEvidenceSurface {


    public readonly records:
        readonly AgentDomainRuntimeBehaviorEvidenceContract[];


    constructor(
        records:
            readonly AgentDomainRuntimeBehaviorEvidenceContract[],
    ) {

        this.records = records;

    }

}