import {
    SpatialUIRuntimeIntelligenceLoop
}
from "../SpatialUIRuntimeIntelligenceLoop";



export function runSpatialUIRuntimeIntelligenceLoopTest():

boolean {


    const loop =
        new SpatialUIRuntimeIntelligenceLoop();



    const result =
        loop.evaluate({

            runtimeState:
                "ACTIVE",


            surfaceId:
                "spatial-command-center",


            activeNodes:
                5,


            timestamp:
                Date.now()

        });



    return (

        result.action ===
        "RENDER"

    );

}