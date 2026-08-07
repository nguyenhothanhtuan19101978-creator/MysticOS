# MCK-BRIDGE-001.3 Machine Execution Bridge Adapter Generator

$ErrorActionPreference = "Stop"

$Root = "src/core/bridge"

Write-Host "🜁 MCK-BRIDGE-001.3 Generator START" -ForegroundColor Cyan


$folders = @(
    "$Root/contracts",
    "$Root/execution"
)


foreach($folder in $folders){

    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Path $folder | Out-Null

        Write-Host "[CREATE] $folder"

    }

}



function Write-CodeFile($Path,$Content){

    if(Test-Path $Path){

        Write-Host "[SKIP EXISTS] $Path" -ForegroundColor Yellow
        return

    }


    Set-Content `
    -Path $Path `
    -Value $Content `
    -Encoding UTF8


    Write-Host "[CREATED] $Path" -ForegroundColor Green

}



Write-CodeFile `
"$Root/contracts/RuntimeCommandContract.ts" `
@'
export interface RuntimeCommandContract {

    commandId:string;

    command:string;

    authority:string;

    evidenceRequired:boolean;

    createdAt:number;

}
'@



Write-CodeFile `
"$Root/execution/ExecutionRequestAdapter.ts" `
@'
import type {
    GovernanceDecisionContract
}
from "../contracts/GovernanceDecisionContract";


import type {
    ExecutionRequestContract
}
from "../contracts/ExecutionRequestContract";


export class ExecutionRequestAdapter {


    adapt(
        decision:GovernanceDecisionContract,
        command:string
    )
    :
    ExecutionRequestContract
    {

        return {

            executionId:
            `EXEC-${Date.now()}`,

            command,

            authority:
            decision.decisionId,

            requireEvidence:
            decision.evidenceRequired

        };

    }

}
'@



Write-CodeFile `
"$Root/execution/RuntimeCommandAdapter.ts" `
@'
import type {
    ExecutionRequestContract
}
from "../contracts/ExecutionRequestContract";


import type {
    RuntimeCommandContract
}
from "../contracts/RuntimeCommandContract";


export class RuntimeCommandAdapter {


    adapt(
        request:ExecutionRequestContract
    )
    :
    RuntimeCommandContract
    {

        return {

            commandId:
            `CMD-${Date.now()}`,

            command:
            request.command,

            authority:
            request.authority,

            evidenceRequired:
            request.requireEvidence,

            createdAt:
            Date.now()

        };

    }

}
'@



Write-CodeFile `
"$Root/execution/ExecutionBridge.ts" `
@'
import type {
    ExecutionRequestContract
}
from "../contracts/ExecutionRequestContract";


import type {
    RuntimeCommandContract
}
from "../contracts/RuntimeCommandContract";


export class ExecutionBridge {


    dispatch(
        request:ExecutionRequestContract
    )
    :
    RuntimeCommandContract
    {

        return {

            commandId:
            `CMD-${Date.now()}`,

            command:
            request.command,

            authority:
            request.authority,

            evidenceRequired:
            request.requireEvidence,

            createdAt:
            Date.now()

        };

    }


}
'@



# Update index exports safely

$Index = "$Root/index.ts"


if(Test-Path $Index){

    $exports = @'

export * from "./contracts/RuntimeCommandContract";

export * from "./execution/ExecutionBridge";

export * from "./execution/ExecutionRequestAdapter";

export * from "./execution/RuntimeCommandAdapter";

'@


    Add-Content `
    -Path $Index `
    -Value $exports


}


Write-Host ""
Write-Host "Running TypeScript validation..." -ForegroundColor Cyan


npx tsc --noEmit


if($LASTEXITCODE -ne 0){

    throw "TypeScript validation failed"

}



Write-Host ""
Write-Host "Running production build..." -ForegroundColor Cyan


npm run build


if($LASTEXITCODE -ne 0){

    throw "Production build failed"

}



Write-Host ""
Write-Host "🟢 MCK-BRIDGE-001.3 VERIFIED" -ForegroundColor Green