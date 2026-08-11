import type {
    StrategicAwarenessGovernanceReviewIntelligenceContract
}
from "./StrategicAwarenessGovernanceReviewIntelligenceContract";


import type {
    StrategicAwarenessGovernanceReviewContext
}
from "./StrategicAwarenessGovernanceReviewContext";


import type {
    StrategicAwarenessGovernanceReviewResult
}
from "./StrategicAwarenessGovernanceReviewResult";


export class StrategicAwarenessGovernanceReviewIntelligenceAdapter
implements StrategicAwarenessGovernanceReviewIntelligenceContract {


    analyzeReview(
        context:
            StrategicAwarenessGovernanceReviewContext
    ):
        StrategicAwarenessGovernanceReviewResult {


        const evidenceValid =
            context.evidence.length > 0;


        const recommendation =

            context.confidence >= 0.8
            &&
            evidenceValid
            &&
            context.riskLevel !== "HIGH"

                ? "PROCEED"
                : "HOLD";



        return {

            reviewId:
                "governance-review-001",

            recommendation,

            requiresCouncilDecision:
                true

        };

    }

}
