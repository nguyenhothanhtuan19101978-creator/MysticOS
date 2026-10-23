import {
    RealityEvolutionPredictionAdapter
} from "../RealityEvolutionPredictionAdapter";


export function RealityEvolutionPredictionTest(){


    const adapter =
        new RealityEvolutionPredictionAdapter();


    const result =
        adapter.adapt({

            memoryId:"m1",

            evolutionState:"executed",

            impact:90,

            source:"positive",

            timestamp:Date.now()

        });


    return (

        result.prediction ===
        "evolution_acceleration"

        &&
        result.governanceRequired === true

    );

}
