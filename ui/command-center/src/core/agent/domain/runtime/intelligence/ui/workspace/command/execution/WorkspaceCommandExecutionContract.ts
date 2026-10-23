export type WorkspaceCommandExecutionState =
  | "requested"
  | "observing"
  | "approved"
  | "rejected";

export interface WorkspaceCommandExecutionRequest {
  executionId: string;

  commandId: string;

  workspaceId: string;

  source: string;

  target: string;

  state: WorkspaceCommandExecutionState;

  governanceRequired: boolean;

  createdAt: string;
}

export interface WorkspaceCommandExecutionContract {
  createExecutionRequest(
    commandId: string,
    workspaceId: string,
    target: string
  ): WorkspaceCommandExecutionRequest;
}