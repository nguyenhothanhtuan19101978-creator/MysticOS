import type {
    WorkspaceCommandExecutionRecommendationContract
}
from "./WorkspaceCommandExecutionRecommendationContract";


export class WorkspaceCommandExecutionRecommendationProvider {


    recommend(
        commandId: string,
        workspaceId: string,
        learningPattern: string
    ):
        WorkspaceCommandExecutionRecommendationContract {


        return {


            recommendationId:
                "workspace-recommendation-" + Date.now(),


            commandId,


            workspaceId,


            recommendation:
                learningPattern === "execution-observation"
                    ? "optimize-execution-flow"
                    : "observe-execution-pattern",


            confidence:
                0.99,


            governanceRequired:
                true,


            recommendationState:
                "observing"

        };

    }


}