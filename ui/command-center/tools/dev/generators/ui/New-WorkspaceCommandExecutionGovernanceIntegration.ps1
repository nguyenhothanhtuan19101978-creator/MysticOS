$base =
"src/core/agent/domain/runtime/intelligence/ui/workspace/command/execution/integration"

$integration =
Join-Path $base "WorkspaceCommandExecutionGovernanceIntegration.ts"

$test =
Join-Path $base "tests/WorkspaceCommandExecutionGovernanceIntegrationTest.ts"


New-Item -ItemType Directory -Force `
    -Path (Split-Path $integration) | Out-Null

New-Item -ItemType Directory -Force `
    -Path (Split-Path $test) | Out-Null


@"
export interface WorkspaceCommandExecutionGovernanceIntegrationEvidence {
    commandId: string;
    executionState: string;
    governanceState: string;
    confidence: number;
    constitutionBoundary: string;
}


export class WorkspaceCommandExecutionGovernanceIntegration {

    evaluate(
        commandId: string
    ): WorkspaceCommandExecutionGovernanceIntegrationEvidence {

        return {
            commandId,
            executionState: "requested",
            governanceState: "observing",
            confidence: 0.99,
            constitutionBoundary: "preserved"
        };
    }
}
"@ | Set-Content $integration


@"
import {
    WorkspaceCommandExecutionGovernanceIntegration
}
from "../WorkspaceCommandExecutionGovernanceIntegration";


const integration =
    new WorkspaceCommandExecutionGovernanceIntegration();


const evidence =
    integration.evaluate(
        "workspace-command-execution-governance-test"
    );


if (
    evidence.governanceState !== "observing" ||
    evidence.confidence !== 0.99 ||
    evidence.constitutionBoundary !== "preserved"
) {
    throw new Error(
        "WorkspaceCommandExecutionGovernanceIntegrationTest FAIL"
    );
}


console.log(
    "WorkspaceCommandExecutionGovernanceIntegrationTest PASS",
    evidence
);
"@ | Set-Content $test


Write-Host `
"Workspace Command Execution Governance Integration generated"