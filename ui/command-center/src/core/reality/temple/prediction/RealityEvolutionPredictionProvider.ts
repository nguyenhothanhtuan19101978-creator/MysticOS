import type {
    RealityEvolutionPredictionState
} from "./RealityEvolutionPredictionState";


export class RealityEvolutionPredictionProvider {


    private readonly state:
        RealityEvolutionPredictionState;


    constructor(
        state:RealityEvolutionPredictionState
    ){

        this.state = state;

    }


    provide(){

        return this.state;

    }

}
