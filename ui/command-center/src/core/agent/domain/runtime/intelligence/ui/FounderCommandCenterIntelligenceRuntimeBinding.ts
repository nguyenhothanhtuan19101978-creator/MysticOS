/**
 * MCK-UI-003.12.3
 *
 * Founder Command Center Intelligence Runtime Binding
 *
 * Responsibility:
 * - Compose runtime dependency chain.
 * - Provide stable Founder Command Center access.
 *
 * Boundary:
 * Binding wires.
 * Provider translates.
 * Gateway exposes.
 * Intelligence decides.
 */


import type {
    AgentDomainRuntimeIntelligenceUISurfaceContract
}
from "./AgentDomainRuntimeIntelligenceUISurfaceContract";


import {
    FounderCommandCenterIntelligencePanelProvider
}
from "./FounderCommandCenterIntelligencePanelProvider";


import {
    FounderCommandCenterIntelligenceGateway
}
from "./FounderCommandCenterIntelligenceGateway";



export interface FounderCommandCenterIntelligenceRuntimeBinding {

    gateway:
        FounderCommandCenterIntelligenceGateway;

}



export function createFounderCommandCenterIntelligenceRuntimeBinding(

    surface:
        AgentDomainRuntimeIntelligenceUISurfaceContract

):
    FounderCommandCenterIntelligenceRuntimeBinding {


    const panelProvider =
        new FounderCommandCenterIntelligencePanelProvider(
            surface
        );


    const gateway =
        new FounderCommandCenterIntelligenceGateway(
            panelProvider
        );


    return {

        gateway

    };

}
