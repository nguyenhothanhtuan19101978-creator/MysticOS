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
