/**
 * MCK-UI-003.12.1
 *
 * Founder Command Center Intelligence Panel Contract
 *
 * Responsibility:
 * - Define read-only intelligence data exposed to Founder UI.
 *
 * Boundary:
 * Founder UI observes intelligence.
 * Founder UI does not control intelligence.
 */


export interface FounderCommandCenterIntelligencePanelState {

    title: string;

    health: string;

    confidence: number;

    observation: string;

    evidenceCount: number;

    governanceState: string;

}


export interface FounderCommandCenterIntelligencePanelContract {


    getPanelState():
        FounderCommandCenterIntelligencePanelState;

}
