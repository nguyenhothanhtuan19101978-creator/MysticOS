import type {
    SpatialAdaptivePolicy
}
from "./SpatialAdaptivePolicy";


import type {
    SpatialAdaptiveState
}
from "./SpatialAdaptiveState";



export class SpatialAdaptiveRenderer {


    adapt(

        nodes:
            number,

        policy:
            SpatialAdaptivePolicy

    ):
        SpatialAdaptiveState {



        if (
            policy.adaptive
            &&
            nodes <= policy.maxNodes
        ) {


            return {


                mode:
                    "ADAPTIVE",


                activeNodes:
                    nodes,


                quality:
                    policy.targetQuality,


                timestamp:
                    Date.now()

            };

        }



        return {


            mode:
                "OPTIMIZED",


            activeNodes:
                Math.min(
                    nodes,
                    policy.maxNodes
                ),


            quality:
                policy.targetQuality,


            timestamp:
                Date.now()

        };

    }

}