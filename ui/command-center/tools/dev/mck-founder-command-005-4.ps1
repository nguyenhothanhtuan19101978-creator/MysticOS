$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"


@"
import type {
    FounderExecutorResult
}
from "./FounderExecutorResult";


import {
    FounderExecutorEvidencePipeline
}
from "./FounderExecutorEvidencePipeline";


import type {
    FounderExecutorRuntimeRequest
}
from "./FounderExecutorRuntimeRequest";



export interface FounderExecutorRuntimeLifecycleResult {

    completed: boolean;

    commandId: string;

    stage: string;

    reason: string;

}



export class FounderExecutorRuntimeLifecycleBridge {



    static process(
        request: FounderExecutorRuntimeRequest,
        result: FounderExecutorResult
    ): FounderExecutorRuntimeLifecycleResult {


        const pipeline =
            FounderExecutorEvidencePipeline.process(
                result
            );


        return {

            completed:
                pipeline.accepted,


            commandId:
                request.commandId,


            stage:
                "RUNTIME_EVIDENCE_LIFECYCLE",


            reason:
                pipeline.reason

        };

    }

}
"@ | Set-Content "$base/FounderExecutorRuntimeLifecycleBridge.ts"


Write-Host "MCK-FOUNDER-COMMAND-005.4 materialized"