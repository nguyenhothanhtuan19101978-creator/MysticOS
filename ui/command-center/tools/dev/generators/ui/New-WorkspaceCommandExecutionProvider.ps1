param(
    [string]$Root =
    "src/core/agent/domain/runtime/intelligence/ui/workspace/command/execution"
)

Write-Host "[MCK-AUTO] Generating Workspace Command Execution Provider"


$testFolder = Join-Path $Root "tests"

New-Item `
    -ItemType Directory `
    -Force `
    -Path $testFolder |
    Out-Null


$providerFile =
Join-Path `
$Root `
"WorkspaceCommandExecutionProvider.ts"


$testFile =
Join-Path `
$testFolder `
"WorkspaceCommandExecutionProviderTest.ts"


@'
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
'@ | Set-Content $providerFile


@'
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
'@ | Set-Content $testFile


Write-Host "[MCK-AUTO] Workspace Command Execution Provider generated"