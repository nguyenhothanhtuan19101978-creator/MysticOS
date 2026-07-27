import {
  useMemo,
  useState,
  type ReactNode,
} from "react";


import {
  WorkspaceContext,
} from "./WorkspaceContext";


import {
  workspaceRegistry,
} from "./WorkspaceRegistry";


import type {
  WorkspaceDefinition,
} from "./types";



interface WorkspaceProviderProps {

  children: ReactNode;

}



export function WorkspaceProvider({
  children,
}: WorkspaceProviderProps) {


  const [
    activeWorkspaceId,
    setActiveWorkspaceId,
  ] =
  useState<string | null>(
    null
  );



  const workspaces =
    useMemo<WorkspaceDefinition[]>(
      () =>
        workspaceRegistry.getAll(),
      []
    );



  const activeWorkspace =
    useMemo(
      () => {

        if(
          !activeWorkspaceId
        ){

          return null;

        }


        return (
          workspaceRegistry.get(
            activeWorkspaceId
          )
          ??
          null
        );

      },
      [
        activeWorkspaceId,
      ]
    );



  function openWorkspace(
    workspaceId:string
  ){

    if(
      workspaceRegistry.has(
        workspaceId
      )
    ){

      setActiveWorkspaceId(
        workspaceId
      );

    }

  }



  function closeWorkspace(){

    setActiveWorkspaceId(
      null
    );

  }



  const value =
  useMemo(
    () => ({

      activeWorkspace,

      openWorkspace,

      closeWorkspace,

      workspaces,

    }),
    [
      activeWorkspace,
      workspaces,
    ]
  );



  return (

    <WorkspaceContext.Provider
      value={value}
    >

      {children}

    </WorkspaceContext.Provider>

  );

}