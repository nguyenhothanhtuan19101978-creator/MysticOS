import {
    SpatialUISelfEvolutionEngine
}
from "../SpatialUISelfEvolutionEngine";



export function runSpatialUISelfEvolutionEngineTest():

boolean {


    const engine =
        new SpatialUISelfEvolutionEngine();



    const result =
        engine.evolve({

            targetBehavior:
                "adaptive-rendering",


            mutationType:
                "OPTIMIZE",


            expectedImprovement:
                0.9,


            timestamp:
                Date.now()

        });



    return (

        result.strategy ===
        "AUTONOMOUS_OPTIMIZATION"

    );

}