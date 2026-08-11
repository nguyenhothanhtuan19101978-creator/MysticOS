$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"

New-Item -ItemType Directory -Force -Path $base | Out-Null


@"
import type {
    FounderExecutorResult
}
from "./FounderExecutorResult";


import type {
    FounderExecutorEvidence
}
from "./FounderExecutorEvidence";


export class FounderExecutorEvidenceAdapter {


    static create(
        result: FounderExecutorResult
    ): FounderExecutorEvidence {


        return {

            commandId:
                result.commandId,


            executorId:
                result.executorId,


            accepted:
                result.executed,


            message:
                result.message,


            timestamp:
                Date.now()

        };

    }

}
"@ | Set-Content "$base/FounderExecutorEvidenceAdapter.ts"


Write-Host "MCK-FOUNDER-COMMAND-004.1 materialized"