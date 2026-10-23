import type {
  WorkspaceCommandExecutionContract,
  WorkspaceCommandExecutionRequest,
} from "./WorkspaceCommandExecutionContract";


export class WorkspaceCommandExecutionProvider
implements WorkspaceCommandExecutionContract {

  createExecutionRequest(
    commandId: string,
    workspaceId: string,
    target: string
  ): WorkspaceCommandExecutionRequest {

    return {
      executionId:
        `workspace-execution-${Date.now()}`,

      commandId,

      workspaceId,

      source:
        "founder-command-center",

      target,

      state:
        "requested",

      governanceRequired:
        true,

      createdAt:
        new Date().toISOString()
    };
  }
}
