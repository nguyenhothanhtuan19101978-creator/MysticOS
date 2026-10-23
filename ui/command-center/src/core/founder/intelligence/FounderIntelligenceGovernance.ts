import type { FounderFeedbackSignal }
from "./FounderIntelligenceFeedbackLoop";


export interface GovernanceResult {

    allowed: boolean;

    reason: string;
}



export class FounderIntelligenceGovernance {



    static validate(
        feedback: FounderFeedbackSignal
    ): GovernanceResult {


        if (!feedback.insightId) {

            return {

                allowed: false,

                reason:
                    "Insight reference missing"
            };
        }


        if (!feedback.type) {

            return {

                allowed: false,

                reason:
                    "Feedback type missing"
            };
        }


        return {

            allowed: true,

            reason:
                "Feedback governance approved"
        };
    }
}
