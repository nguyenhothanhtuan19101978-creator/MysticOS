import type {
    StrategicAwarenessGovernanceReviewContext
}
from "./StrategicAwarenessGovernanceReviewContext";


import type {
    StrategicAwarenessGovernanceReviewResult
}
from "./StrategicAwarenessGovernanceReviewResult";


export interface StrategicAwarenessGovernanceReviewIntelligenceContract {


    analyzeReview(
        context:
            StrategicAwarenessGovernanceReviewContext
    ):
        StrategicAwarenessGovernanceReviewResult;


}
