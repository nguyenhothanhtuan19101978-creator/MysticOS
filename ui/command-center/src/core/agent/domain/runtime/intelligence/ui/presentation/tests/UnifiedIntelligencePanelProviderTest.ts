/**
 * MCK-UI-006.2
 *
 * Unified Intelligence Panel Provider Test
 */

import {
    UnifiedIntelligencePanelProvider
}
from "../UnifiedIntelligencePanelProvider";



const surface = {

    getUnifiedIntelligenceSnapshot() {


        return {


            health:
                "healthy" as const,


            confidence:
                0.98,


            summary:
                "Unified intelligence available.",


            founder: {


                observation:
                    "Founder observation active.",


                confidence:
                    0.97

            },


            spatial: {


                observation:
                    "Spatial observation active.",


                activeEntities:
                    10,


                confidence:
                    0.96

            }

        };

    }

};



const provider =
    new UnifiedIntelligencePanelProvider(
        surface
    );



const panel =
    provider.provide();



if (
    panel.status !==
    "active"
) {

    throw new Error(
        "Panel status mapping failed"
    );

}



if (
    panel.confidenceLabel !==
    "98%"
) {

    throw new Error(
        "Panel confidence mapping failed"
    );

}



console.log(
    "UnifiedIntelligencePanelProviderTest PASS",
    panel
);