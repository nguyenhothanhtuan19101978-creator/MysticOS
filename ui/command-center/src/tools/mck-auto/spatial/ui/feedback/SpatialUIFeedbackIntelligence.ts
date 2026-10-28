import type {
    SpatialUIFeedbackObservation
}
from "./SpatialUIFeedbackObservation";


import type {
    SpatialUIFeedbackMemory
}
from "./SpatialUIFeedbackMemory";



export class SpatialUIFeedbackIntelligence {



    analyze(

        observation:
            SpatialUIFeedbackObservation

    ):
        SpatialUIFeedbackMemory {



        return {


            executionId:
                observation.executionId,


            learnedPattern:
                observation.success
                ? "stable-execution"
                : "needs-adjustment",


            confidence:
                observation.quality,


            timestamp:
                Date.now()

        };

    }

}