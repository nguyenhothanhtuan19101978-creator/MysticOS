import type {
    AgentDomainRuntimeBehaviorEvidenceSurfaceAdapter
}
from "../evidence/surface/AgentDomainRuntimeBehaviorEvidenceSurfaceAdapter";

import {
    AgentDomainRuntimeBehaviorIntelligenceSnapshot
}
from "./AgentDomainRuntimeBehaviorIntelligenceSnapshot";


export class AgentDomainRuntimeBehaviorIntelligenceAdapter {


    private readonly surface:
        AgentDomainRuntimeBehaviorEvidenceSurfaceAdapter;


    constructor(
        surface:
            AgentDomainRuntimeBehaviorEvidenceSurfaceAdapter,
    ) {

        this.surface = surface;

    }


    public snapshot():
        AgentDomainRuntimeBehaviorIntelligenceSnapshot {


        const records =
            this.surface
                .snapshot()
                .records;


        const totalEvidence =
            records.length;


        const approvedCount =
            records.filter(
                item => item.approved,
            ).length;


        const rejectedCount =
            totalEvidence -
            approvedCount;


        const successRate =
            totalEvidence === 0
                ? 0
                :
                approvedCount /
                totalEvidence;


        return new AgentDomainRuntimeBehaviorIntelligenceSnapshot(

            totalEvidence,

            approvedCount,

            rejectedCount,

            successRate,

            records,

        );

    }

}