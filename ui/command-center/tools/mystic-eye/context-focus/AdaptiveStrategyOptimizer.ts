import { FeedbackLearningEngine }
from "./FeedbackLearningEngine";

import { StrategyRefinementModel }
from "./StrategyRefinementModel";

import { OptimizationGovernance }
from "./OptimizationGovernance";


export class AdaptiveStrategyOptimizer {


    private learning =
        new FeedbackLearningEngine();


    private refinement =
        new StrategyRefinementModel();


    private governance =
        new OptimizationGovernance();



    optimize(
        result: unknown
    ) {


        const feedback =
            this.learning.learn(
                result
            );


        const strategy =
            this.refinement.refine(
                feedback
            );


        const approval =
            this.governance.review();



        return {

            strategy,

            approval

        };

    }


}
