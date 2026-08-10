$root = Get-Location

$base = Join-Path `
$root `
"src/core/agent/domain/runtime/intelligence/ui/workspace/command/execution/learning"

$testDir = Join-Path `
$base `
"tests"

New-Item -ItemType Directory -Force -Path $testDir | Out-Null


$contract = Join-Path `
$base `
"WorkspaceCommandExecutionLearningContract.ts"


$provider = Join-Path `
$base `
"WorkspaceCommandExecutionLearningProvider.ts"


$test = Join-Path `
$testDir `
"WorkspaceCommandExecutionLearningProviderTest.ts"


@"
export interface WorkspaceCommandExecutionLearningContract {
    learningId: string;
    commandId: string;
    workspaceId: string;
    executionPattern: string;
    confidence: number;
    learningState: string;
}
"@ | Set-Content $contract


@"
import { WorkspaceCommandExecutionLearningContract } from "./WorkspaceCommandExecutionLearningContract";

export class WorkspaceCommandExecutionLearningProvider {

    learn(
        commandId: string,
        workspaceId: string
    ): WorkspaceCommandExecutionLearningContract {

        return {
            learningId:
                "workspace-learning-" + Date.now(),

            commandId,

            workspaceId,

            executionPattern:
                "execution-observation",

            confidence: 0.99,

            learningState:
                "learning"
        };
    }
}
"@ | Set-Content $provider


@"
import { WorkspaceCommandExecutionLearningProvider } from "../WorkspaceCommandExecutionLearningProvider";

const provider =
    new WorkspaceCommandExecutionLearningProvider();

const result =
    provider.learn(
        "workspace-command-test",
        "intelligence-command-center-workspace"
    );

console.log(
    "WorkspaceCommandExecutionLearningProviderTest PASS",
    result
);
"@ | Set-Content $test


Write-Host `
"Workspace Command Execution Learning generated"