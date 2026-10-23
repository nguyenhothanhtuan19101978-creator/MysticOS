import type {
    StrategicAwarenessCouncilDecisionIntelligenceContract
}
from "./StrategicAwarenessCouncilDecisionIntelligenceContract";


import type {
    StrategicAwarenessCouncilDecisionContext
}
from "./StrategicAwarenessCouncilDecisionContext";


import type {
    StrategicAwarenessCouncilDecisionResult
}
from "./StrategicAwarenessCouncilDecisionResult";


export class StrategicAwarenessCouncilDecisionIntelligenceAdapter
implements StrategicAwarenessCouncilDecisionIntelligenceContract {


    analyzeDecision(
        context:
            StrategicAwarenessCouncilDecisionContext
    ):
        StrategicAwarenessCouncilDecisionResult {


        const validEvidence =
            context.evidence.length > 0;


        const decisionRecommendation =


            context.recommendation === "PROCEED"
            &&
            context.confidence >= 0.8
            &&
            validEvidence


                ? "ACCEPT"

                :

                context.recommendation === "REJECT"

                    ? "DECLINE"

                    :

                    "DEFER";



        return {

            decisionId:
                "council-decision-intelligence-001",

            decisionRecommendation,

            requiresCouncilAuthority:
                true

        };

    }

}
