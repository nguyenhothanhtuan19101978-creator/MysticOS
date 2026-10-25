import {
    SpatialUIOptimizationEngine
}
from "../SpatialUIOptimizationEngine";



export function runSpatialUIOptimizationEngineTest():

boolean {


    const engine =
        new SpatialUIOptimizationEngine();



    const result =
        engine.optimize(

            0.8,

            0.4,

            {

                targetQuality:
                    0.95,


                maxResourceUsage:
                    0.8,


                autoOptimize:
                    true

            }

        );



    return (

        result.status ===
        "OPTIMIZED"

    );

}