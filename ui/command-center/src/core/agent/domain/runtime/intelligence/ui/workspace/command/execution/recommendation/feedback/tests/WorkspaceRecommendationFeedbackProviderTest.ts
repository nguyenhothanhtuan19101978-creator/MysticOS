import {
    WorkspaceRecommendationFeedbackProvider
}
from "../WorkspaceRecommendationFeedbackProvider";


const provider =
    new WorkspaceRecommendationFeedbackProvider();


const result =
    provider.capture(
        "workspace-recommendation-test",
        "workspace-recommendation-surface-test",
        "Founder observation recorded.",
        0.99,
        "observation"
    );


console.log(
    "WorkspaceRecommendationFeedbackProviderTest PASS",
    result
);
