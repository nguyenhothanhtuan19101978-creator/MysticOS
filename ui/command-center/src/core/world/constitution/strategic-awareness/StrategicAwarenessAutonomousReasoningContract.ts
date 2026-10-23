import type {
    StrategicAwarenessReasoningContext
}
from "./StrategicAwarenessReasoningContext";


import type {
    StrategicAwarenessReasoningResult
}
from "./StrategicAwarenessReasoningResult";


export interface StrategicAwarenessAutonomousReasoningContract {


    reason(
        context:
            StrategicAwarenessReasoningContext
    ):
        StrategicAwarenessReasoningResult;


}
