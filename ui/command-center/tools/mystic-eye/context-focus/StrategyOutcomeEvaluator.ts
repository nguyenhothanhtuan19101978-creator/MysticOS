export interface StrategyOutcome {

    successProbability: number;

    confidence: number;

}


export class StrategyOutcomeEvaluator {


    evaluate(
        scenario: unknown
    ): StrategyOutcome {
        void scenario;


        return {

            successProbability:
                0.5,

            confidence:
                0.5

        };

    }


}
