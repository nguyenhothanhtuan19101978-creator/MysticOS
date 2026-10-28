$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"


@"
export interface FounderExecutorRuntimeRequest {

    commandId: string;

    executorId: string;

}
"@ | Set-Content "$base/FounderExecutorRuntimeRequest.ts"


Write-Host "FounderExecutorRuntimeRequest materialized"