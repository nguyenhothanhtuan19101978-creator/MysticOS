import type {
    FounderExecutorRuntimeRequest
}
from "./FounderExecutorRuntimeRequest";


export interface FounderExecutorRuntimeOrchestrationResult {

    completed: boolean;

    commandId: string;

    stage: string;

    reason: string;

}



export class FounderExecutorRuntimeOrchestrator {



    static run(
        request: FounderExecutorRuntimeRequest
    ): FounderExecutorRuntimeOrchestrationResult {


        if (!request.commandId) {

            return {

                completed: false,

                commandId: "",

                stage:
                    "RUNTIME_ORCHESTRATOR",

                reason:
                    "Missing command id"

            };

        }



        return {

            completed: true,

            commandId:
                request.commandId,

            stage:
                "RUNTIME_ORCHESTRATOR",

            reason:
                "Runtime orchestration accepted"

        };

    }

}
