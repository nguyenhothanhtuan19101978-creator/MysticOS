import type { FounderFeedbackSignal }
from "./FounderIntelligenceFeedbackLoop";

import {
    FounderIntelligenceGovernance
}
from "./FounderIntelligenceGovernance";


export interface LearningBoundaryResult {

    accepted: boolean;

    reason: string;
}



export class FounderIntelligenceLearningBoundary {



    static validate(
        feedback: FounderFeedbackSignal
    ): LearningBoundaryResult {


        const governance =
            FounderIntelligenceGovernance.validate(
                feedback
            );


        if (!governance.allowed) {

            return {

                accepted: false,

                reason:
                    governance.reason
            };
        }


        return {

            accepted: true,

            reason:
                "Learning boundary approved"
        };
    }
}
