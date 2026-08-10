/**
 * MCK-UI-007.2
 *
 * Intelligence Workspace Provider Test
 */


import type {
    UnifiedIntelligencePanelContract
} from "../../presentation/UnifiedIntelligencePanelContract";


import {
    IntelligenceWorkspaceProvider
} from "../IntelligenceWorkspaceProvider";



const panels: UnifiedIntelligencePanelContract[] = [

    {

        panelId:
            "unified-intelligence-panel",


        title:
            "Unified Intelligence",


        status:
            "active",


        health:
            "healthy",


        confidenceLabel:
            "98%",


        summary:
            "Unified intelligence available.",


        observation:
            "Intelligence active.",


        evidenceCount:
            1

    }

];



const provider =
    new IntelligenceWorkspaceProvider(
        panels
    );



const workspace =
    provider.provide();



if (
    workspace.state !==
    "ready"
) {

    throw new Error(
        "Workspace state mapping failed"
    );

}



if (
    workspace.observationCount !==
    1
) {

    throw new Error(
        "Observation count failed"
    );

}



if (
    workspace.panels[0].panelId !==
    "unified-intelligence-panel"
) {

    throw new Error(
        "Panel composition failed"
    );

}



console.log(
    "IntelligenceWorkspaceProviderTest PASS",
    workspace
);