import type {
    WorkspaceRecommendationSurfaceContract
}
from "./WorkspaceRecommendationSurfaceContract";


export class WorkspaceRecommendationSurfaceProvider {


    project(
        recommendationId: string,
        governanceState: string,
        confidence: number,
        summary: string
    ):
        WorkspaceRecommendationSurfaceContract {


        const visible =
            governanceState === "observing";


        return {


            surfaceId:
                "workspace-recommendation-surface-" +
                Date.now(),


            recommendationId,


            governanceState,


            confidence,


            displayState:
                visible
                    ? "available"
                    : "restricted",


            visibility:
                visible
                    ? "visible"
                    : "hidden",


            observation:
                summary

        };

    }


}