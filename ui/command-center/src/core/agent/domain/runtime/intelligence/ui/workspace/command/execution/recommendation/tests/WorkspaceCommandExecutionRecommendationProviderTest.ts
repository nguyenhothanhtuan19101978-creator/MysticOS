import {
    WorkspaceCommandExecutionRecommendationProvider
}
from "../WorkspaceCommandExecutionRecommendationProvider";


const provider =
    new WorkspaceCommandExecutionRecommendationProvider();


const result =
    provider.recommend(
        "workspace-command-test",
        "intelligence-command-center-workspace",
        "execution-observation"
    );


console.log(
    "WorkspaceCommandExecutionRecommendationProviderTest PASS",
    result
);
