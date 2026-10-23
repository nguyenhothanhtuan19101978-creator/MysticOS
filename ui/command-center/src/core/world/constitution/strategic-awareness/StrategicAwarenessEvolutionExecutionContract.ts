import type {
    StrategicAwarenessEvolutionExecutionContext
}
from "./StrategicAwarenessEvolutionExecutionContext";


import type {
    StrategicAwarenessEvolutionExecutionResult
}
from "./StrategicAwarenessEvolutionExecutionResult";


export interface StrategicAwarenessEvolutionExecutionContract {


    evaluateExecution(
        context:
            StrategicAwarenessEvolutionExecutionContext
    ):
        StrategicAwarenessEvolutionExecutionResult;


}
