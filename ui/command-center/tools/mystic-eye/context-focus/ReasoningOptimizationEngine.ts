import { ReasoningPathAnalyzer }
from "./ReasoningPathAnalyzer";

import { InferenceQualityEvaluator }
from "./InferenceQualityEvaluator";

import { ReasoningGovernance }
from "./ReasoningGovernance";


export class ReasoningOptimizationEngine {


    private analyzer =
        new ReasoningPathAnalyzer();


    private evaluator =
        new InferenceQualityEvaluator();


    private governance =
        new ReasoningGovernance();



    optimize(
        reasoning: unknown
    ) {


        const path =
            this.analyzer.analyze(
                reasoning
            );


        const quality =
            this.evaluator.evaluate(
                path
            );


        const approval =
            this.governance.review();



        return {

            path,

            quality,

            approval

        };

    }


}
