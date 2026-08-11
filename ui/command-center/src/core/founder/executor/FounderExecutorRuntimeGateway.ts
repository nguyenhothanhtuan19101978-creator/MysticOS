import type {
    FounderExecutorRuntimeRequest
}
from "./FounderExecutorRuntimeRequest";


export interface FounderExecutorRuntimeResult {

    activated: boolean;

    commandId: string;

    executorId: string;

    reason: string;

}



export class FounderExecutorRuntimeGateway {



    static activate(
    request: FounderExecutorRuntimeRequest
): FounderExecutorRuntimeResult {


        if (!request.commandId) {

            return {

                activated: false,

                commandId: "",

                executorId:
                    request.executorId,

                reason:
                    "Missing command id"

            };

        }



        return {

            activated: true,

            commandId:
                request.commandId,

            executorId:
                request.executorId,

            reason:
                "Executor runtime activated"

        };

    }

}
