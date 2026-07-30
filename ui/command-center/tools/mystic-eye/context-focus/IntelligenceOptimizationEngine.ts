import { ContextPerformanceAnalyzer }
from "./ContextPerformanceAnalyzer";

import { ContextQualityScorer }
from "./ContextQualityScorer";

import { OptimizationFeedbackLoop }
from "./OptimizationFeedbackLoop";


export class IntelligenceOptimizationEngine {


    private performance =
        new ContextPerformanceAnalyzer();


    private quality =
        new ContextQualityScorer();


    private feedback =
        new OptimizationFeedbackLoop();



    optimize(context: unknown) {


        const performance =
            this.performance.analyze(context);


        const quality =
            this.quality.score(context);


        const feedback =
            this.feedback.generate({
                performance,
                quality
            });


        return {

            performance,

            quality,

            feedback

        };

    }


}
