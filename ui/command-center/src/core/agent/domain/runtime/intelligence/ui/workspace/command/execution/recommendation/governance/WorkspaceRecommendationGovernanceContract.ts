export interface WorkspaceRecommendationGovernanceContract {

    recommendationId: string;

    commandId: string;

    workspaceId: string;

    confidence: number;

    governanceState: string;

    constitutionBoundary: string;

    allowed: boolean;

    reason: string;
}
