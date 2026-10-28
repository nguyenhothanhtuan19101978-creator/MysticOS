export interface OutcomePrediction {

    probability: number;

    confidence: number;

}


export class OutcomePredictionEvaluator {


    predict(
        decision: unknown
    ): OutcomePrediction {
        void decision;


        return {

            probability:
                0.5,

            confidence:
                0.5

        };

    }


}
