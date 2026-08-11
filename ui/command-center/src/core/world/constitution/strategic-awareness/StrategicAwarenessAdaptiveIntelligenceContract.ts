import type {
    StrategicAwarenessAdaptiveState
}
from "./StrategicAwarenessAdaptiveState";


export interface StrategicAwarenessAdaptiveIntelligenceContract {


    evolve(
        context:
            StrategicAwarenessAdaptiveContext
    ):
        StrategicAwarenessAdaptiveState;


}


export interface StrategicAwarenessAdaptiveContext {

    awarenessId:
        string;

    historicalSignals:
        string[];

}
