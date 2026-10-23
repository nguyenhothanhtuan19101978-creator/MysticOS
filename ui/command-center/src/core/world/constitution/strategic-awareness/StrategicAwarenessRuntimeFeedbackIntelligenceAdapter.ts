import type {
    StrategicAwarenessRuntimeFeedbackIntelligenceContract
}
from "./StrategicAwarenessRuntimeFeedbackIntelligenceContract";


import type {
    StrategicAwarenessRuntimeFeedbackContext
}
from "./StrategicAwarenessRuntimeFeedbackContext";


import type {
    StrategicAwarenessFeedbackIntelligenceResult
}
from "./StrategicAwarenessFeedbackIntelligenceResult";


export class StrategicAwarenessRuntimeFeedbackIntelligenceAdapter
implements StrategicAwarenessRuntimeFeedbackIntelligenceContract {


    analyze(
        context:
            StrategicAwarenessRuntimeFeedbackContext
    ):
        StrategicAwarenessFeedbackIntelligenceResult {


        return {

            feedbackId:
                "feedback-001",


            learningSignal:
                context.executionStatus === "EXECUTED"
                    ? "successful-execution-pattern"
                    : "execution-risk-pattern",


            confidence:
                context.evidence.length > 0
                    ? 0.85
                    : 0.5,


            evolutionRequired:
                true

        };

    }

}
