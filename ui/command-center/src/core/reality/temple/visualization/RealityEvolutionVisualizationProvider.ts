import type {
    RealityEvolutionVisualizationState
} from "./RealityEvolutionVisualizationState";


export class RealityEvolutionVisualizationProvider {

    private readonly state:
        RealityEvolutionVisualizationState;


    constructor(
        state: RealityEvolutionVisualizationState
    ) {
        this.state = state;
    }


    provide():
        RealityEvolutionVisualizationState {

        return this.state;

    }

}