export class PredictionConfidenceManager {


    evaluate(
        prediction: unknown
    ) {


        return {

            prediction,

            confidence:
                0.5,

            status:
                "probabilistic"

        };

    }


}
