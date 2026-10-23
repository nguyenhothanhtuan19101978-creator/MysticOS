import type {
    RealityEnvironmentState
}
from "./RealityEnvironmentState";


export interface RealityEnvironmentIntelligenceContract {

    observe():
        RealityEnvironmentState;


    evaluate(
        state:RealityEnvironmentState
    ):
        boolean;
}
