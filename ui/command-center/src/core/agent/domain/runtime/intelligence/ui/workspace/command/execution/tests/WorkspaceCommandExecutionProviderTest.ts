import {
  WorkspaceCommandExecutionProvider
} from "../WorkspaceCommandExecutionProvider";


const provider =
 new WorkspaceCommandExecutionProvider();


const execution =
 provider.createExecutionRequest(
   "workspace-command-test",
   "intelligence-command-center-workspace",
   "unified-intelligence-panel"
 );


console.log(
 "WorkspaceCommandExecutionProviderTest PASS",
 {
   executionId:
     execution.executionId,

   commandId:
     execution.commandId,

   workspaceId:
     execution.workspaceId,

   target:
     execution.target,

   state:
     execution.state,

   governanceRequired:
     execution.governanceRequired
 }
);
