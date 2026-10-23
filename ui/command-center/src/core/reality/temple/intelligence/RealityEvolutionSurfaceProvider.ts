import type {
    RealityEvolutionSurfaceState
} from "./RealityEvolutionSurfaceState";


export class RealityEvolutionSurfaceProvider {

    private readonly state: RealityEvolutionSurfaceState;


    constructor(
        state: RealityEvolutionSurfaceState
    ) {
        this.state = state;
    }


    provide(): RealityEvolutionSurfaceState {
        return this.state;
    }
}
