/**
 * MCK-UI-003.12.2
 *
 * Founder Command Center Intelligence Gateway
 *
 * Responsibility:
 * - Provide stable read-only entry point for Founder UI.
 * - Bridge Command Center and Intelligence Panel Provider.
 *
 * Boundary:
 * UI observes.
 * Gateway exposes.
 * Intelligence decides.
 */


import type {
    FounderCommandCenterIntelligencePanelContract,
    FounderCommandCenterIntelligencePanelState
}
from "./FounderCommandCenterIntelligencePanelContract";



export class FounderCommandCenterIntelligenceGateway {


    constructor(
        private readonly panel:
            FounderCommandCenterIntelligencePanelContract
    ) {}



    getIntelligencePanelState():
        FounderCommandCenterIntelligencePanelState {

        return this.panel.getPanelState();

    }

}
