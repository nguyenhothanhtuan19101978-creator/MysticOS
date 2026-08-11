import type {
    StrategicAwarenessEvolutionAuthorizationContext
}
from "./StrategicAwarenessEvolutionAuthorizationContext";


import type {
    StrategicAwarenessEvolutionAuthorizationDecision
}
from "./StrategicAwarenessEvolutionAuthorizationDecision";


export interface StrategicAwarenessEvolutionAuthorizationContract {


    authorize(
        context:
            StrategicAwarenessEvolutionAuthorizationContext
    ):
        StrategicAwarenessEvolutionAuthorizationDecision;


}
