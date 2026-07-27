import type {
  WorkspaceDefinition,
} from "./types";



class WorkspaceRegistry {

  private workspaces: Map<
    string,
    WorkspaceDefinition
  > = new Map();



  register(
    workspace: WorkspaceDefinition
  ): void {

    this.workspaces.set(
      workspace.id,
      workspace
    );

  }



  unregister(
    workspaceId: string
  ): void {

    this.workspaces.delete(
      workspaceId
    );

  }



  get(
    workspaceId: string
  ):
    WorkspaceDefinition
    | undefined {

    return this.workspaces.get(
      workspaceId
    );

  }



  getAll():
    WorkspaceDefinition[] {

    return Array.from(
      this.workspaces.values()
    );

  }



  has(
    workspaceId: string
  ):
    boolean {

    return this.workspaces.has(
      workspaceId
    );

  }



  clear(): void {

    this.workspaces.clear();

  }

}



export const workspaceRegistry =
  new WorkspaceRegistry();