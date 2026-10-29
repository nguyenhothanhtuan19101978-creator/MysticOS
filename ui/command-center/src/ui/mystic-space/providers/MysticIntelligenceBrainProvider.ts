import {
    AgentDomainRuntimeBehaviorIntelligenceFactory
}
from "../../../core/agent/domain/runtime/intelligence/AgentDomainRuntimeBehaviorIntelligenceFactory";


import {
    AgentDomainRuntimeBehaviorEvidenceRegistry
}
from "../../../core/agent/domain/runtime/evidence/AgentDomainRuntimeBehaviorEvidenceRegistry";


import {
    AgentDomainRuntimeBehaviorEvidenceSurfaceAdapter
}
from "../../../core/agent/domain/runtime/evidence/surface/AgentDomainRuntimeBehaviorEvidenceSurfaceAdapter";


export interface MysticIntelligenceBrainState {

    state:
        string;


    confidence:
        number;


    observations:
        number;


    approved:
        number;


    rejected:
        number;

}



export function getMysticIntelligenceBrain():

MysticIntelligenceBrainState {


    const evidenceRegistry =
        new AgentDomainRuntimeBehaviorEvidenceRegistry();



    const surface =
        new AgentDomainRuntimeBehaviorEvidenceSurfaceAdapter(
            evidenceRegistry,
        );



    const intelligenceFacade =
        new AgentDomainRuntimeBehaviorIntelligenceFactory()
            .create(
                surface,
            );



    const snapshot =
        intelligenceFacade
            .intelligenceSnapshot();



    return {


        state:

            snapshot.totalEvidence > 0

                ? "ACTIVE"

                : "OBSERVING",



        confidence:

            snapshot.successRate,



        observations:

            snapshot.totalEvidence,



        approved:

            snapshot.approvedCount,



        rejected:

            snapshot.rejectedCount,


    };

}