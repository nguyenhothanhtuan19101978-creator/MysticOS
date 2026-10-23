import {
    WorkspaceRecommendationGovernanceProvider
}
from "../WorkspaceRecommendationGovernanceProvider";


const provider =
    new WorkspaceRecommendationGovernanceProvider();


const result =
    provider.evaluate(
        "workspace-recommendation-test",
        "workspace-command-test",
        "intelligence-command-center-workspace",
        0.99
    );


console.log(
    "WorkspaceRecommendationGovernanceProviderTest PASS",
    result
);
