export interface WorkspaceCommandExecutionLearningContract {
    learningId: string;
    commandId: string;
    workspaceId: string;
    executionPattern: string;
    confidence: number;
    learningState: string;
}
