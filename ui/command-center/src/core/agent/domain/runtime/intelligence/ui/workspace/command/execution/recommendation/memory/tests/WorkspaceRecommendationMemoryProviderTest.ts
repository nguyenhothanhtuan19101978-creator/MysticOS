import {
    WorkspaceRecommendationMemoryProvider
}
from "../WorkspaceRecommendationMemoryProvider";


const provider =
    new WorkspaceRecommendationMemoryProvider();


const result =
    provider.store(

        "workspace-recommendation-test",

        "workspace-evolution-test",

        "generated"
    );


if (

    result.memoryState !== "stored" ||

    result.learningSignal !== "generated"

) {

    throw new Error(
        "WorkspaceRecommendationMemoryProviderTest FAILED"
    );
}


console.log(

    "WorkspaceRecommendationMemoryProviderTest PASS",

    result
);
