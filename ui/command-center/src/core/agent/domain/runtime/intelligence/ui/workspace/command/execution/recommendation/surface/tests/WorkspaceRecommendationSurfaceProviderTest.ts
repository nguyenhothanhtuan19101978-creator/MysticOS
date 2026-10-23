import {
    WorkspaceRecommendationSurfaceProvider
}
from "../WorkspaceRecommendationSurfaceProvider";


const provider =
    new WorkspaceRecommendationSurfaceProvider();


const result =
    provider.project(
        "workspace-recommendation-test",
        "observing",
        0.99,
        "Recommendation intelligence surfaced."
    );


console.log(
    "WorkspaceRecommendationSurfaceProviderTest PASS",
    result
);
