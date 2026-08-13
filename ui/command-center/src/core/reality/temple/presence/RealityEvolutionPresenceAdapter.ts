import type {
    RealityEvolutionVisualizationState
} from "../visualization/RealityEvolutionVisualizationState";


import type {
    RealityEvolutionPresenceContract
} from "./RealityEvolutionPresenceContract";


export class RealityEvolutionPresenceAdapter {


    adapt(
        state:RealityEvolutionVisualizationState
    ):RealityEvolutionPresenceContract {


        return {

            presenceMode:
                state.visible
                    ? "visible"
                    : "hidden",

            resonanceLevel:
                state.state.intelligenceLevel,

            interactionAvailable:
                state.visible,

            evolutionState:
                state.state.evolutionState

        };

    }

}
