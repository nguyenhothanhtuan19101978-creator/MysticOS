export interface OutcomePrediction {

    probability: number;

    confidence: number;

}


export class OutcomePredictionEvaluator {


    predict(
        decision: unknown
    ): OutcomePrediction {


        return {

            probability:
                0.5,

            confidence:
                0.5

        };

    }


}
