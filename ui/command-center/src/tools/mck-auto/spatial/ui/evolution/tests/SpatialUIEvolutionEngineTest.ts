import {
    SpatialUIEvolutionEngine
}
from "../SpatialUIEvolutionEngine";



export function runSpatialUIEvolutionEngineTest():

boolean {


    const engine =
        new SpatialUIEvolutionEngine();



    const result =
        engine.evolve(

            0.95,

            0.80,

            {

                minimumImprovement:
                    0.05,


                allowEvolution:
                    true,


                targetQuality:
                    1

            }

        );



    return result.evolved;

}