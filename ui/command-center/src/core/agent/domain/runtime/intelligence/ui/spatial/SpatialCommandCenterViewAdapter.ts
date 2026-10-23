/**
 * MCK-UI-004.2
 *
 * Spatial Command Center View Adapter
 *
 * Responsibility:
 *
 * - Transform spatial surface observation
 *   into command center view model.
 */

import type {
    SpatialIntelligenceSurfaceContract
}
from "./SpatialIntelligenceSurfaceContract";

import type {
    SpatialCommandCenterViewModel
}
from "./SpatialCommandCenterViewModel";



export class SpatialCommandCenterViewAdapter {


    private readonly surface:
        SpatialIntelligenceSurfaceContract;



    constructor(
        surface:
            SpatialIntelligenceSurfaceContract
    ) {

        this.surface = surface;

    }



    adapt():

        SpatialCommandCenterViewModel {


        const scene =
            this.surface.getSceneObservation();



        const intelligence =
            this.surface.getIntelligenceObservation();



        return {


            title:
                "Spatial Intelligence",


            sceneSummary:
                scene.spatialContext,


            activeEntitySummary:
                `${scene.activeEntities} active entities`,


            health:
                intelligence.health,


            confidenceLabel:
                `${Math.round(
                    intelligence.confidence * 100
                )}%`,


            observation:
                intelligence.observation

        };

    }


}