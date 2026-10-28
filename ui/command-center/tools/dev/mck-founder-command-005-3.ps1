$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"


@"
import type {
    FounderExecutorContract
}
from "./FounderExecutorContract";


import type {
    FounderExecutorRuntimeRequest
}
from "./FounderExecutorRuntimeRequest";


import type {
    FounderExecutorResult
}
from "./FounderExecutorResult";



export class FounderExecutorRuntimeExecutionBridge {


    static execute(
        executor: FounderExecutorContract,
        request: FounderExecutorRuntimeRequest
    ): FounderExecutorResult {


        return executor.execute({

            commandId:
                request.commandId,

            executorId:
                request.executorId

        });

    }

}
"@ | Set-Content "$base/FounderExecutorRuntimeExecutionBridge.ts"


Write-Host "MCK-FOUNDER-COMMAND-005.3 materialized"