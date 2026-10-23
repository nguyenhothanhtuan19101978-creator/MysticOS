import type {
    SpatialUIRuntimeObservation
}
from "./SpatialUIRuntimeObservation";


import type {
    SpatialUIRuntimeDecision
}
from "./SpatialUIRuntimeDecision";



export class SpatialUIRuntimeIntelligenceLoop {


    evaluate(

        observation:
            SpatialUIRuntimeObservation

    ):
        SpatialUIRuntimeDecision {


        if (
            observation.activeNodes > 0
        ) {


            return {


                action:
                    "RENDER",


                confidence:
                    0.9,


                reason:
                    "Spatial nodes available"

            };

        }



        return {


            action:
                "WAIT",


            confidence:
                0.5,


            reason:
                "No active spatial nodes"

        };

    }

}