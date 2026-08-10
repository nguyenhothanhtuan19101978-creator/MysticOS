import type {
    WorkspaceRecommendationGovernanceContract
}
from "./WorkspaceRecommendationGovernanceContract";


export class WorkspaceRecommendationGovernanceProvider {


    evaluate(
        recommendationId: string,
        commandId: string,
        workspaceId: string,
        confidence: number
    ):
        WorkspaceRecommendationGovernanceContract {


        return {


            recommendationId,


            commandId,


            workspaceId,


            confidence,


            governanceState:
                "observing",


            constitutionBoundary:
                "preserved",


            allowed:
                confidence >= 0.8,


            reason:
                "Recommendation requires governance observation."

        };

    }


}