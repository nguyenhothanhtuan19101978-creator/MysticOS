import type {
    RealityEvolutionSurfaceState
} from "../intelligence/RealityEvolutionSurfaceState";


import type {
    RealityEvolutionVisualizationContract
} from "./RealityEvolutionVisualizationContract";


export class RealityEvolutionVisualizationAdapter {


    adapt(
        state:RealityEvolutionSurfaceState
    ):RealityEvolutionVisualizationContract {


        return {

            title:
                "Reality Evolution",

            evolutionState:
                state.phase,

            intelligenceLevel:
                state.awareness,

            activity:
                state.signalCount > 0
                    ? "active"
                    : "idle",

            governance:
                state.governance

        };

    }

}
