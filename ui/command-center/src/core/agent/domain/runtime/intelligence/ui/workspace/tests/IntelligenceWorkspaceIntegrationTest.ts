/**
 * MCK-UI-007.3
 *
 * Intelligence Workspace Integration Test
 *
 * Validates:
 *
 * Unified Intelligence
 *
 *      ↓
 *
 * Panel Provider
 *
 *      ↓
 *
 * Workspace Provider
 */


import type {
    UnifiedIntelligenceSurfaceContract
} from "../../unified/UnifiedIntelligenceSurfaceContract";


import {
    UnifiedIntelligencePanelProvider
} from "../../presentation/UnifiedIntelligencePanelProvider";


import {
    IntelligenceWorkspaceProvider
} from "../IntelligenceWorkspaceProvider";



const unifiedSurface: UnifiedIntelligenceSurfaceContract = {


    getUnifiedIntelligenceSnapshot() {


        return {


            health:
                "healthy",


            confidence:
                0.99,


            summary:
                "Unified intelligence workspace observation active.",


            founder:
            {

                observation:
                    "Founder intelligence online.",


                confidence:
                    0.98

            },


            spatial:
            {

                observation:
                    "Spatial intelligence online.",


                activeEntities:
                    20,


                confidence:
                    0.97

            }

        };

    }

};



const panelProvider =
    new UnifiedIntelligencePanelProvider(
        unifiedSurface
    );



const panel =
    panelProvider.provide();



const workspaceProvider =
    new IntelligenceWorkspaceProvider(
        [
            panel
        ]
    );



const workspace =
    workspaceProvider.provide();



if (
    workspace.workspaceId !==
    "intelligence-command-center-workspace"
) {

    throw new Error(
        "Workspace identity failed"
    );

}



if (
    workspace.state !==
    "ready"
) {

    throw new Error(
        "Workspace state failed"
    );

}



if (
    workspace.panels.length !==
    1
) {

    throw new Error(
        "Workspace panel composition failed"
    );

}



if (
    workspace.panels[0].panelId !==
    "unified-intelligence-panel"
) {

    throw new Error(
        "Panel reference propagation failed"
    );

}



if (
    workspace.observationCount !==
    1
) {

    throw new Error(
        "Observation aggregation failed"
    );

}



console.log(
    "IntelligenceWorkspaceIntegrationTest PASS",
    workspace
);