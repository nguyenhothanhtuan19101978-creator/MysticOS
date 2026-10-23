import {
    WorkspaceRecommendationEvolutionProvider
}
from "../WorkspaceRecommendationEvolutionProvider";


const provider =
    new WorkspaceRecommendationEvolutionProvider();


const result =
    provider.evolve(
        "workspace-recommendation-test",
        "workspace-feedback-test",
        "generated"
    );


if (
    result.evolutionState !== "learning" ||
    result.improvementSignal !== "generated"
) {

    throw new Error(
        "WorkspaceRecommendationEvolutionProviderTest FAILED"
    );
}


console.log(
    "WorkspaceRecommendationEvolutionProviderTest PASS",
    result
);
