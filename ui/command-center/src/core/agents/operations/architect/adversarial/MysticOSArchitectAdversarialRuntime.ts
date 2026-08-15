import type {
    MysticOSArchitectIndependentReview
} from "./MysticOSArchitectIndependentReview";

import type {
    MysticOSArchitectAdversarialResult
} from "./MysticOSArchitectAdversarialResult";

export class MysticOSArchitectAdversarialRuntime {

    review(
        architectA:MysticOSArchitectIndependentReview,
        architectB:MysticOSArchitectIndependentReview
    ):MysticOSArchitectAdversarialResult {

        if (
            architectA.architectId ===
            architectB.architectId
        ){

            throw new Error(
                "Adversarial runtime requires two distinct architects."
            );

        }

        return {

            pairId:
                architectA.pairId,

            proposalId:
                architectA.proposalId,

            architectAReviewId:
                architectA.reviewId,

            architectBReviewId:
                architectB.reviewId,

            challenges:[],

            outcome:
                "CONDITIONAL",

            reason:
                "Reviews must be challenged by the adversarial engine before final outcome.",

            governanceRequired:
                true,

            sealed:true

        };

    }

}
