import {
    SpatialUIAutonomousActionEngine
}
from "../SpatialUIAutonomousActionEngine";



export function runSpatialUIAutonomousActionEngineTest():

boolean {


    const engine =
        new SpatialUIAutonomousActionEngine();



    const result =
        engine.decide({

            expectedQuality:
                0.4,


            risk:
                0.9,


            timestamp:
                Date.now()

        });



    return (

        result.type ===
        "STABILIZE"

    );

}