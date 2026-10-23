/**
 * MCK-UI-006.3
 *
 * Unified Intelligence Presentation Integration Test
 *
 * Validates:
 *
 * Unified Intelligence Surface
 *
 *     ->
 *
 * Panel Provider
 *
 *     ->
 *
 * Presentation Contract
 */

import {
    UnifiedIntelligencePanelProvider
}
from "../UnifiedIntelligencePanelProvider";



const unifiedSurface = {


    getUnifiedIntelligenceSnapshot() {


        return {


            health:
                "healthy" as const,


            confidence:
                0.99,


            summary:
                "Unified command center intelligence active.",


            founder: {


                observation:
                    "Founder intelligence observation active.",


                confidence:
                    0.98

            },


            spatial: {


                observation:
                    "Spatial intelligence observation active.",


                activeEntities:
                    25,


                confidence:
                    0.97

            }

        };

    }

};



const provider =
    new UnifiedIntelligencePanelProvider(
        unifiedSurface
    );



const panel =
    provider.provide();



if (
    panel.panelId !==
    "unified-intelligence-panel"
) {

    throw new Error(
        "Panel identity validation failed"
    );

}



if (
    panel.status !==
    "active"
) {

    throw new Error(
        "Panel lifecycle state failed"
    );

}



if (
    panel.confidenceLabel !==
    "99%"
) {

    throw new Error(
        "Confidence propagation failed"
    );

}



if (
    !panel.observation.includes(
        "Founder intelligence observation active."
    )
) {

    throw new Error(
        "Founder observation missing"
    );

}



if (
    !panel.observation.includes(
        "Spatial intelligence observation active."
    )
) {

    throw new Error(
        "Spatial observation missing"
    );

}



if (
    panel.evidenceCount !==
    1
) {

    throw new Error(
        "Evidence visibility failed"
    );

}



console.log(
    "UnifiedIntelligencePresentationIntegrationTest PASS",
    panel
);