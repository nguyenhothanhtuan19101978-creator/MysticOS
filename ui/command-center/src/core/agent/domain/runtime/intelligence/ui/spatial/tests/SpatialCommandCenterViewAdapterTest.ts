/**
 * MCK-UI-004.2
 *
 * Spatial Command Center View Adapter Test
 */

import {
    SpatialCommandCenterViewAdapter
}
from "../SpatialCommandCenterViewAdapter";



const surface = {


    getSceneObservation() {


        return {


            sceneId:
                "spatial-main",


            activeEntities:
                5,


            spatialContext:
                "Founder spatial awareness zone"

        };

    },


    getIntelligenceObservation() {


        return {


            health:
                "healthy" as const,


            confidence:
                0.96,


            observation:
                "Spatial intelligence active."

        };

    }

};



const adapter =
    new SpatialCommandCenterViewAdapter(
        surface
    );



const view =
    adapter.adapt();



if (
    view.confidenceLabel !== "96%"
) {

    throw new Error(
        "Spatial confidence mapping failed"
    );

}



console.log(
    "SpatialCommandCenterViewAdapterTest PASS",
    view
);