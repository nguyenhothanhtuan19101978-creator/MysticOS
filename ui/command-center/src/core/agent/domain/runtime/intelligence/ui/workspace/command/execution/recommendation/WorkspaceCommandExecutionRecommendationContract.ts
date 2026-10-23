export interface WorkspaceCommandExecutionRecommendationContract {

    recommendationId: string;

    commandId: string;

    workspaceId: string;

    recommendation: string;

    confidence: number;

    governanceRequired: boolean;

    recommendationState: string;
}
