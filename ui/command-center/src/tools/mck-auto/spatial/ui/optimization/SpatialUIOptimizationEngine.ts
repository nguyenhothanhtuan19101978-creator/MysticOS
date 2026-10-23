import type {
    SpatialUIOptimizationPolicy
}
from "./SpatialUIOptimizationPolicy";


import type {
    SpatialUIOptimizationState
}
from "./SpatialUIOptimizationState";



export class SpatialUIOptimizationEngine {


    optimize(

        currentQuality:
            number,

        resourceUsage:
            number,

        policy:
            SpatialUIOptimizationPolicy

    ):
        SpatialUIOptimizationState {


        if (

            policy.autoOptimize
            &&
            resourceUsage <= policy.maxResourceUsage

        ) {


            return {


                status:
                    "OPTIMIZED",


                renderQuality:
                    policy.targetQuality,


                resourceUsage,


                timestamp:
                    Date.now()

            };

        }



        return {


            status:
                "DEGRADED",


            renderQuality:
                currentQuality,


            resourceUsage,


            timestamp:
                Date.now()

        };

    }

}