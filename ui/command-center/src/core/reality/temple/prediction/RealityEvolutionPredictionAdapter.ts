import type {
    RealityEvolutionMemoryContract
} from "../memory/RealityEvolutionMemoryContract";


import type {
    RealityEvolutionPredictionContract
} from "./RealityEvolutionPredictionContract";


export class RealityEvolutionPredictionAdapter {


    adapt(
        memory:RealityEvolutionMemoryContract
    ):RealityEvolutionPredictionContract {


        return {

            prediction:
                memory.impact > 50
                    ? "evolution_acceleration"
                    : "stable_evolution",


            confidence:
                Math.min(
                    100,
                    memory.impact
                ),


            evolutionDirection:
                memory.evolutionState,


            governanceRequired:true

        };

    }

}
