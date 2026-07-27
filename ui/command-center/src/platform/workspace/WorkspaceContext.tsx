import {
  createContext,
  useContext,
} from "react";


import type {
  WorkspaceDefinition,
} from "./types";



export interface WorkspaceContextValue {

  activeWorkspace:
    WorkspaceDefinition
    | null;


  openWorkspace:
    (
      workspaceId:string
    ) => void;


  closeWorkspace:
    () => void;


  workspaces:
    WorkspaceDefinition[];

}



export const WorkspaceContext =
  createContext<
    WorkspaceContextValue
    | undefined
  >(undefined);



export function useWorkspace(){

  const context =
    useContext(
      WorkspaceContext
    );


  if(!context){

    throw new Error(
      "useWorkspace must be used inside WorkspaceProvider"
    );

  }


  return context;

}