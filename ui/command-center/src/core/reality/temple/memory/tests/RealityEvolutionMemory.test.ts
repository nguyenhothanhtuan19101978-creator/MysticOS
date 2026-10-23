import {
    RealityEvolutionMemoryAdapter
} from "../RealityEvolutionMemoryAdapter";


export function RealityEvolutionMemoryTest(){


    const adapter =
        new RealityEvolutionMemoryAdapter();


    const result =
        adapter.adapt({

            responseStatus:"executed",

            governanceDecision:"eligible",

            learningSignal:"positive",

            evolutionImpact:90

        });


    return (

        result.evolutionState === "executed" &&
        result.impact === 90

    );

}
