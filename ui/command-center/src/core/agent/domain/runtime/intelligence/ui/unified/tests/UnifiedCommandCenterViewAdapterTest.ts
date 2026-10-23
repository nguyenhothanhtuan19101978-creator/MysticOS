/**
 * MCK-UI-005.2
 *
 * Unified Command Center View Adapter Test
 */

import {
    UnifiedCommandCenterViewAdapter
}
from "../UnifiedCommandCenterViewAdapter";



const surface = {


    getUnifiedIntelligenceSnapshot() {


        return {


            health:
                "healthy" as const,


            confidence:
                0.97,


            summary:
                "Founder and spatial intelligence unified.",


            founder: {


                observation:
                    "Founder intelligence active.",


                confidence:
                    0.95

            },


            spatial: {


                observation:
                    "Spatial intelligence active.",


                activeEntities:
                    8,


                confidence:
                    0.96

            }

        };

    }

};



const adapter =
    new UnifiedCommandCenterViewAdapter(
        surface
    );



const view =
    adapter.adapt();



if (
    view.confidenceLabel !==
    "97%"
) {

    throw new Error(
        "Unified confidence mapping failed"
    );

}



if (
    view.activeEntities !==
    "8 active entities"
) {

    throw new Error(
        "Spatial aggregation failed"
    );

}



console.log(
    "UnifiedCommandCenterViewAdapterTest PASS",
    view
);