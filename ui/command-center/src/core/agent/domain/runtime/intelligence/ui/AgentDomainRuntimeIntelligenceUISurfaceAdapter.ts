/**
 * MCK-UI-003.11.4
 *
 * Agent Domain Runtime Intelligence UI Surface Adapter
 *
 * Responsibility:
 *
 * - Adapt runtime intelligence observations into UI contract.
 *
 * - Preserve domain ownership of decisions.
 *
 * Boundary:
 * UI observes.
 * Adapter translates.
 * Domain reasons.
 */

import type {
    AgentDomainRuntimeIntelligenceUISurfaceContract,
    AgentDomainRuntimeIntelligenceUIStatus,
    AgentDomainRuntimeIntelligenceUIEvidence,
    AgentDomainRuntimeIntelligenceUIGovernanceState
} from "./AgentDomainRuntimeIntelligenceUISurfaceContract";


export interface AgentDomainRuntimeIntelligenceObservationSource {

    getRuntimeStatus():
        AgentDomainRuntimeIntelligenceUIStatus;


    getRuntimeEvidence():
        AgentDomainRuntimeIntelligenceUIEvidence[];


    getGovernanceObservation():
        AgentDomainRuntimeIntelligenceUIGovernanceState;

}



export class AgentDomainRuntimeIntelligenceUISurfaceAdapter
implements AgentDomainRuntimeIntelligenceUISurfaceContract {


    private readonly source:
        AgentDomainRuntimeIntelligenceObservationSource;



    constructor(
        source:
            AgentDomainRuntimeIntelligenceObservationSource
    ) {

        this.source = source;

    }



    getStatus():
        AgentDomainRuntimeIntelligenceUIStatus {

        return this.source.getRuntimeStatus();

    }



    getEvidence():
        AgentDomainRuntimeIntelligenceUIEvidence[] {

        return this.source.getRuntimeEvidence();

    }



    getGovernanceState():
        AgentDomainRuntimeIntelligenceUIGovernanceState {

        return this.source.getGovernanceObservation();

    }


}