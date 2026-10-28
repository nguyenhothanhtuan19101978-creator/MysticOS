export class DecisionConfidenceManager {


    assess(
        recommendation: unknown
    ) {


        return {

            recommendation,

            confidence:
                0.5,

            status:
                "review-required"

        };

    }


}
