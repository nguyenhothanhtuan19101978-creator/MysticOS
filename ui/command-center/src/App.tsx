import {
  FounderShell,
} from "./ui/shell";


import {
  WorkspaceProvider,
  bootstrapWorkspaces,
} from "./platform/workspace";


bootstrapWorkspaces();


export default function App(){

  return (

    <WorkspaceProvider>

      <FounderShell />

    </WorkspaceProvider>

  );

}