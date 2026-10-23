import type {
    StrategicAwarenessInsightContext
}
from "./StrategicAwarenessInsightContext";


import type {
    StrategicAwarenessArbitrationResult
}
from "./StrategicAwarenessArbitrationResult";


export interface StrategicAwarenessDecisionGovernanceArbitrationContract {


    arbitrate(
        insight:
            StrategicAwarenessInsightContext
    ):
        StrategicAwarenessArbitrationResult;


}
