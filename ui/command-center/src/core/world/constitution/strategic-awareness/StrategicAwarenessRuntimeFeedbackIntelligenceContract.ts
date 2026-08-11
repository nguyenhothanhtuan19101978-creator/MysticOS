import type {
    StrategicAwarenessRuntimeFeedbackContext
}
from "./StrategicAwarenessRuntimeFeedbackContext";


import type {
    StrategicAwarenessFeedbackIntelligenceResult
}
from "./StrategicAwarenessFeedbackIntelligenceResult";


export interface StrategicAwarenessRuntimeFeedbackIntelligenceContract {


    analyze(
        context:
            StrategicAwarenessRuntimeFeedbackContext
    ):
        StrategicAwarenessFeedbackIntelligenceResult;


}
