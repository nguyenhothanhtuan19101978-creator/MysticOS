/**
 * MCK-UI-003.12.1
 *
 * Founder Command Center Intelligence Panel Provider
 *
 * Responsibility:
 *
 * - Compose UI panel state from intelligence surface.
 *
 * Boundary:
 * Provider exposes observation only.
 */

import type {
    FounderCommandCenterIntelligencePanelContract,
    FounderCommandCenterIntelligencePanelState
} from "./FounderCommandCenterIntelligencePanelContract";

import type {
    AgentDomainRuntimeIntelligenceUISurfaceContract
} from "./AgentDomainRuntimeIntelligenceUISurfaceContract";


export class FounderCommandCenterIntelligencePanelProvider
implements FounderCommandCenterIntelligencePanelContract {


    private readonly surface:
        AgentDomainRuntimeIntelligenceUISurfaceContract;



    constructor(
        surface:
            AgentDomainRuntimeIntelligenceUISurfaceContract
    ) {

        this.surface = surface;

    }



    getPanelState():
        FounderCommandCenterIntelligencePanelState {


        const status =
            this.surface.getStatus();


        const evidence =
            this.surface.getEvidence();


        const governance =
            this.surface.getGovernanceState();



        return {

            title:
                "Founder Intelligence Panel",


            health:
                status.health,


            confidence:
                status.confidence,


            observation:
                status.observation,


            evidenceCount:
                evidence.length,


            governanceState:
                governance.state

        };

    }


}