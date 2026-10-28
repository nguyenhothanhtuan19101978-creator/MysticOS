import { LearningPatternAnalyzer }
from "./LearningPatternAnalyzer";

import { AdaptiveLearningStrategy }
from "./AdaptiveLearningStrategy";

import { MetaLearningGovernance }
from "./MetaLearningGovernance";


export class MetaLearningEngine {


    private analyzer =
        new LearningPatternAnalyzer();


    private strategy =
        new AdaptiveLearningStrategy();


    private governance =
        new MetaLearningGovernance();



    optimizeLearning(
        history: unknown
    ) {


        const pattern =
            this.analyzer.analyze(
                history
            );


        const learningStrategy =
            this.strategy.create(
                pattern
            );


        const approval =
            this.governance.review();



        return {

            learningStrategy,

            approval

        };

    }


}
