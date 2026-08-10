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
