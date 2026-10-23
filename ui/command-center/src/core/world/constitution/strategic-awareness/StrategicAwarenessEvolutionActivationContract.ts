import type {
    StrategicAwarenessEvolutionActivationContext
}
from "./StrategicAwarenessEvolutionActivationContext";


import type {
    StrategicAwarenessEvolutionActivationResult
}
from "./StrategicAwarenessEvolutionActivationResult";


export interface StrategicAwarenessEvolutionActivationContract {


    activate(
        context:
            StrategicAwarenessEvolutionActivationContext
    ):
        StrategicAwarenessEvolutionActivationResult;


}
