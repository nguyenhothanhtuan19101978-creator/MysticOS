import type {
    StrategicAwarenessEvolutionReviewGateContract
}
from "./StrategicAwarenessEvolutionReviewGateContract";


import type {
    StrategicAwarenessEvolutionReviewContext
}
from "./StrategicAwarenessEvolutionReviewContext";


import type {
    StrategicAwarenessEvolutionReviewResult
}
from "./StrategicAwarenessEvolutionReviewResult";


export class StrategicAwarenessEvolutionReviewGateAdapter
implements StrategicAwarenessEvolutionReviewGateContract {


    review(
        context:
            StrategicAwarenessEvolutionReviewContext
    ):
        StrategicAwarenessEvolutionReviewResult {


        const valid =
            context.candidateId.length > 0
            &&
            context.evidence.length > 0
            &&
            context.governanceStatus === "APPROVED";


        return {

            reviewId:
                "evolution-review-001",

            reviewStatus:
                valid
                    ? "VALID"
                    : "REJECTED",

            authorizationRequired:
                true

        };

    }

}
