import type {
    RealityEvolutionPresenceState
} from "./RealityEvolutionPresenceState";


export class RealityEvolutionPresenceProvider {


    private readonly state:
        RealityEvolutionPresenceState;


    constructor(
        state:RealityEvolutionPresenceState
    ){

        this.state = state;

    }


    provide():
        RealityEvolutionPresenceState {

        return this.state;

    }

}
