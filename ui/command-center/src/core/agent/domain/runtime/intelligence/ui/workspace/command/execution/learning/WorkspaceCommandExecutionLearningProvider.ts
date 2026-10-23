import type {
    WorkspaceCommandExecutionLearningContract
}
from "./WorkspaceCommandExecutionLearningContract";



export class WorkspaceCommandExecutionLearningProvider {


    learn(
        commandId: string,
        workspaceId: string
    ):
        WorkspaceCommandExecutionLearningContract {


        return {

            learningId:
                "workspace-learning-" + Date.now(),


            commandId,


            workspaceId,


            executionPattern:
                "execution-observation",


            confidence:
                0.99,


            learningState:
                "learning"

        };

    }


}