$base =
"src/core/agent/domain/runtime/intelligence/ui/workspace/command/execution"

$adapter =
Join-Path $base "WorkspaceCommandExecutionGovernanceAdapter.ts"

$test =
Join-Path $base "tests/WorkspaceCommandExecutionGovernanceAdapterTest.ts"


New-Item -ItemType Directory -Force `
    -Path (Split-Path $adapter) | Out-Null

@"
export interface WorkspaceCommandExecutionGovernanceDecision {
    state: "observing" | "approved" | "rejected";
    reason: string;
    confidence: number;
}

export class WorkspaceCommandExecutionGovernanceAdapter {

    evaluate(): WorkspaceCommandExecutionGovernanceDecision {

        return {
            state: "observing",
            reason:
                "Workspace command execution requires governance observation.",
            confidence: 0.99
        };
    }
}
"@ | Set-Content $adapter


@"
import { WorkspaceCommandExecutionGovernanceAdapter }
from "../WorkspaceCommandExecutionGovernanceAdapter";

const adapter =
    new WorkspaceCommandExecutionGovernanceAdapter();

const decision =
    adapter.evaluate();

if (
    decision.state !== "observing" ||
    decision.confidence !== 0.99
) {
    throw new Error(
        "WorkspaceCommandExecutionGovernanceAdapterTest FAIL"
    );
}

console.log(
    "WorkspaceCommandExecutionGovernanceAdapterTest PASS",
    decision
);
"@ | Set-Content $test


Write-Host `
"Workspace Command Execution Governance Adapter generated"