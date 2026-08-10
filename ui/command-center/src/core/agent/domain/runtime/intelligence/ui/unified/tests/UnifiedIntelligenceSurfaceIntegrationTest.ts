/**
 * MCK-UI-005.3
 *
 * Unified Intelligence Surface Integration Test
 *
 * Validates:
 *
 * Founder Intelligence
 *        +
 * Spatial Intelligence
 *        ->
 * Unified Command Center Surface
 */


import {
    UnifiedCommandCenterViewAdapter
}
from "../UnifiedCommandCenterViewAdapter";



const unifiedSurface = {


    getUnifiedIntelligenceSnapshot() {


        return {


            health:
                "healthy",


            confidence:
                0.99,


            summary:
                "Founder and spatial intelligence unified observation active.",


            founder: {


                observation:
                    "Founder awareness active.",


                confidence:
                    0.97

            },


            spatial: {


                observation:
                    "Spatial awareness active.",


                activeEntities:
                    15,


                confidence:
                    0.98

            }

        };

    }

};



const adapter =
    new UnifiedCommandCenterViewAdapter(
        unifiedSurface
    );



const view =
    adapter.adapt();



if (
    view.title !==
    "Unified Intelligence"
) {

    throw new Error(
        "Unified title mapping failed"
    );

}



if (
    view.confidenceLabel !==
    "99%"
) {

    throw new Error(
        "Unified confidence propagation failed"
    );

}



if (
    view.founderObservation !==
    "Founder awareness active."
) {

    throw new Error(
        "Founder intelligence propagation failed"
    );

}



if (
    view.spatialObservation !==
    "Spatial awareness active."
) {

    throw new Error(
        "Spatial intelligence propagation failed"
    );

}



if (
    view.activeEntities !==
    "15 active entities"
) {

    throw new Error(
        "Spatial entity aggregation failed"
    );

}



console.log(
    "UnifiedIntelligenceSurfaceIntegrationTest PASS",
    view
);
