import type {
    StrategicAwarenessDecisionGovernanceArbitrationContract
}
from "./StrategicAwarenessDecisionGovernanceArbitrationContract";


import type {
    StrategicAwarenessInsightContext
}
from "./StrategicAwarenessInsightContext";


import type {
    StrategicAwarenessArbitrationResult
}
from "./StrategicAwarenessArbitrationResult";


export class StrategicAwarenessDecisionGovernanceArbitrationAdapter
implements StrategicAwarenessDecisionGovernanceArbitrationContract {


    arbitrate(
        insight:
            StrategicAwarenessInsightContext
    ):
        StrategicAwarenessArbitrationResult {


        if (
            insight.confidence >= 0.8 &&
            insight.evidence.length > 0
        ) {

            return {

                decisionStatus:
                    "ALLOW",

                governanceChecked:
                    true,

                reason:
                    "Evidence and confidence threshold satisfied"

            };

        }


        return {

            decisionStatus:
                "REVIEW",

            governanceChecked:
                true,

            reason:
                "Governance review required"

        };

    }

}
