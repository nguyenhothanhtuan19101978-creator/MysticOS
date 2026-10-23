import type {
    StrategicAwarenessCouncilDecisionContext
}
from "./StrategicAwarenessCouncilDecisionContext";


import type {
    StrategicAwarenessCouncilDecisionResult
}
from "./StrategicAwarenessCouncilDecisionResult";


export interface StrategicAwarenessCouncilDecisionIntelligenceContract {


    analyzeDecision(
        context:
            StrategicAwarenessCouncilDecisionContext
    ):
        StrategicAwarenessCouncilDecisionResult;


}
