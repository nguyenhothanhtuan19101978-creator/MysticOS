$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"


@"
import type {
    FounderExecutorRequest
}
from "./FounderExecutorRequest";


export interface FounderExecutorRuntimeResult {

    activated: boolean;

    commandId: string;

    executorId: string;

    reason: string;

}



export class FounderExecutorRuntimeGateway {



    static activate(
        request: FounderExecutorRequest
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
"@ | Set-Content "$base/FounderExecutorRuntimeGateway.ts"


Write-Host "MCK-FOUNDER-COMMAND-005.1 materialized"