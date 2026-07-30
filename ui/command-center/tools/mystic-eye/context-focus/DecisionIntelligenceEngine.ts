import { DecisionModelAnalyzer }
from "./DecisionModelAnalyzer";

import { OutcomePredictionEvaluator }
from "./OutcomePredictionEvaluator";

import { DecisionGovernance }
from "./DecisionGovernance";


export class DecisionIntelligenceEngine {


    private analyzer =
        new DecisionModelAnalyzer();


    private predictor =
        new OutcomePredictionEvaluator();


    private governance =
        new DecisionGovernance();



    analyze(
        context: unknown
    ) {


        const decision =
            this.analyzer.analyze(
                context
            );


        const outcome =
            this.predictor.predict(
                decision
            );


        const approval =
            this.governance.review();



        return {

            decision,

            outcome,

            approval

        };

    }


}
