/**
 * MCK-UI-005.2
 *
 * Unified Command Center View Adapter
 *
 * Responsibility:
 *
 * - Convert unified intelligence
 *   snapshot into UI view model.
 */

import type {
    UnifiedIntelligenceSurfaceContract
}
from "./UnifiedIntelligenceSurfaceContract";

import type {
    UnifiedCommandCenterViewModel
}
from "./UnifiedCommandCenterViewModel";



export class UnifiedCommandCenterViewAdapter {


    private readonly surface:
        UnifiedIntelligenceSurfaceContract;



    constructor(
        surface:
            UnifiedIntelligenceSurfaceContract
    ) {

        this.surface = surface;

    }



    adapt():

        UnifiedCommandCenterViewModel {



        const snapshot =
            this.surface.getUnifiedIntelligenceSnapshot();



        return {


            title:
                "Unified Intelligence",


            health:
                snapshot.health,


            confidenceLabel:
                `${Math.round(
                    snapshot.confidence * 100
                )}%`,


            summary:
                snapshot.summary,


            founderObservation:
                snapshot.founder.observation,


            spatialObservation:
                snapshot.spatial.observation,


            activeEntities:
                `${snapshot.spatial.activeEntities} active entities`

        };

    }


}