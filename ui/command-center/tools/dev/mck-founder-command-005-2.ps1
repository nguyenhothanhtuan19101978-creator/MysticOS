$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"


@"
import {
    FounderExecutorResolver
}
from "./FounderExecutorResolver";


import type {
    FounderExecutorRuntimeRequest
}
from "./FounderExecutorRuntimeRequest";


export interface FounderExecutorRuntimeResolution {

    resolved: boolean;

    commandId: string;

    executorId: string;

    reason: string;

}



export class FounderExecutorRuntimeResolver {


    static resolve(
        request: FounderExecutorRuntimeRequest
    ): FounderExecutorRuntimeResolution {


        const executor =
            FounderExecutorResolver.resolve(
                request.executorId
            );


        if (!executor) {

            return {

                resolved: false,

                commandId:
                    request.commandId,

                executorId:
                    request.executorId,

                reason:
                    "Executor not found"

            };

        }


        return {

            resolved: true,

            commandId:
                request.commandId,

            executorId:
                request.executorId,

            reason:
                "Executor resolved"

        };

    }

}
"@ | Set-Content "$base/FounderExecutorRuntimeResolver.ts"


Write-Host "MCK-FOUNDER-COMMAND-005.2 materialized"