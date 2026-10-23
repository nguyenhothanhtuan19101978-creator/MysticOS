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
