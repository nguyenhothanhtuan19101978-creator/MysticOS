import type {
    RealityEvolutionMemoryState
} from "./RealityEvolutionMemoryState";


export class RealityEvolutionMemoryProvider {


    private readonly state:
        RealityEvolutionMemoryState;


    constructor(
        state:RealityEvolutionMemoryState
    ){

        this.state = state;

    }


    provide():
        RealityEvolutionMemoryState {

        return this.state;

    }

}
