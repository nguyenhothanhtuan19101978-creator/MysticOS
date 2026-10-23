import type {
    StrategicAwarenessEvolutionState
}
from "./StrategicAwarenessEvolutionState";


export interface StrategicAwarenessGovernanceLoopContract {


    recordGovernanceFeedback(
        feedback:
            StrategicAwarenessEvolutionState
    ):
        StrategicAwarenessEvolutionState;


}
