import type {
  ReactNode,
} from "react";


export interface WorkspaceDefinition {

  id: string;

  title: string;

  icon?: string;


  render?: () => ReactNode;


  permissions?: string[];

  commands?: string[];

}


export interface WorkspaceState {

  activeWorkspaceId: string | null;

  availableWorkspaces: WorkspaceDefinition[];

}