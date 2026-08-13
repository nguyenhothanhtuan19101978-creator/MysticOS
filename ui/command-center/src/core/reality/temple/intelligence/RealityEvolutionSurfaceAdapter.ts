import type {
    RealityEvolutionSurfaceState
} from "./RealityEvolutionSurfaceState";


import type {
    RealityStrategicState
} from "../../../spatial/reality/strategic/RealityStrategicState";


export class RealityEvolutionSurfaceAdapter {

    adapt(
        state: RealityStrategicState
    ): RealityEvolutionSurfaceState {

        return {
            phase: state.strategy,
            awareness: state.confidence,
            signalCount: state.active ? 1 : 0,
            recommendation: state.active,
            governance: state.active
                ? "active"
                : "inactive"
        };
    }
}