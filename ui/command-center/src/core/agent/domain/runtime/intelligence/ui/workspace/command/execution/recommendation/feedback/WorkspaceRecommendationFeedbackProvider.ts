import type {
    WorkspaceRecommendationFeedbackContract
}
from "./WorkspaceRecommendationFeedbackContract";


export class WorkspaceRecommendationFeedbackProvider {


    capture(
        recommendationId: string,
        surfaceId: string,
        observation: string,
        confidence: number,
        feedbackType: string
    ):
        WorkspaceRecommendationFeedbackContract {


        return {


            feedbackId:
                "workspace-feedback-" +
                Date.now(),


            recommendationId,


            surfaceId,


            feedbackType,


            observation,


            confidence,


            runtimeState:
                "observing",


            learningSignal:
                "captured",


            observationRecorded:
                true

        };

    }


}