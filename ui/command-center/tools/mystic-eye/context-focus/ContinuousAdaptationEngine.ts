import { FeedbackAnalysisModel }
from "./FeedbackAnalysisModel";

import { LearningAdjustmentManager }
from "./LearningAdjustmentManager";

import { AdaptationCycleMonitor }
from "./AdaptationCycleMonitor";


export class ContinuousAdaptationEngine {


    private feedback =
        new FeedbackAnalysisModel();


    private learning =
        new LearningAdjustmentManager();


    private monitor =
        new AdaptationCycleMonitor();



    adapt(
        input: unknown
    ) {


        const analysis =
            this.feedback.analyze(
                input
            );


        const adjustment =
            this.learning.adjust(
                analysis
            );


        return this.monitor.monitor(
            adjustment
        );

    }


}
