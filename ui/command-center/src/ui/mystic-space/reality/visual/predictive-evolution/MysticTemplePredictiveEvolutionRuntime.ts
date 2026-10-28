import {

    MysticTemplePredictiveEvolutionEngine

} from "./MysticTemplePredictiveEvolutionEngine";


import type {

    MysticEvolutionPredictionInput

} from "./MysticTemplePredictiveEvolutionContract";



export class MysticTemplePredictiveEvolutionRuntime {


    private engine =
        new MysticTemplePredictiveEvolutionEngine();



    forecast(

        input:
        MysticEvolutionPredictionInput

    ){

        return this.engine.predict(
            input
        );

    }

}