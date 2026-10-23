/**
 * MCK-UI-004.3
 *
 * Spatial Intelligence Surface Integration Test
 *
 * Validates:
 *
 * Spatial Intelligence
 *
 *     ->
 *
 * Spatial Command Center View Model
 */

import {
    SpatialCommandCenterViewAdapter
}
from "../SpatialCommandCenterViewAdapter";



const spatialSurface = {


    getSceneObservation() {


        return {


            sceneId:
                "founder-spatial-zone",


            activeEntities:
                12,


            spatialContext:
                "MysticOS spatial awareness environment"

        };

    },


    getIntelligenceObservation() {


        return {


            health:
                "healthy" as const,


            confidence:
                0.98,


            observation:
                "Spatial intelligence observation active."

        };

    }

};



const adapter =
    new SpatialCommandCenterViewAdapter(
        spatialSurface
    );



const view =
    adapter.adapt();



if (
    view.title !==
    "Spatial Intelligence"
) {

    throw new Error(
        "Spatial surface title mapping failed"
    );

}



if (
    view.activeEntitySummary !==
    "12 active entities"
) {

    throw new Error(
        "Spatial entity propagation failed"
    );

}



if (
    view.confidenceLabel !==
    "98%"
) {

    throw new Error(
        "Spatial confidence propagation failed"
    );

}



console.log(
    "SpatialIntelligenceSurfaceIntegrationTest PASS",
    view
);