export interface WorkspaceRecommendationFeedbackContract {

    feedbackId: string;

    recommendationId: string;

    surfaceId: string;

    feedbackType: string;

    observation: string;

    confidence: number;

    runtimeState: string;

    learningSignal: string;

    observationRecorded: boolean;
}
