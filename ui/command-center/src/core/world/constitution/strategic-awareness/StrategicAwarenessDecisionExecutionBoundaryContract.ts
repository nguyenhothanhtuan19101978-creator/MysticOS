import type {
    StrategicAwarenessExecutionContext
}
from "./StrategicAwarenessExecutionContext";


import type {
    StrategicAwarenessExecutionResult
}
from "./StrategicAwarenessExecutionResult";


export interface StrategicAwarenessDecisionExecutionBoundaryContract {


    execute(
        context:
            StrategicAwarenessExecutionContext
    ):
        StrategicAwarenessExecutionResult;


}
