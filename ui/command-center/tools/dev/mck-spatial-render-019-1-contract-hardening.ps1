$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-019.1 ==="
Write-Host "Contract Hardening + Evidence Boundary"
Write-Host ""


$path="src/core/spatial/reality/intelligence"


if(!(Test-Path $path)){
    New-Item -ItemType Directory -Force $path | Out-Null
}


@'
export interface RealityEnvironmentEvidence {

    realityId:string;

    observedAt:number;

    awarenessLevel:number;

    activeEntities:number;

}
'@ | Out-File `
"$path/RealityEnvironmentEvidence.ts" `
-Encoding utf8



@'
import type {
    RealityEnvironmentState
}
from "./RealityEnvironmentState";


import type {
    RealityEnvironmentEvidence
}
from "./RealityEnvironmentEvidence";


export class RealityEnvironmentEvidenceAdapter {


    create(
        state:RealityEnvironmentState
    ):
    RealityEnvironmentEvidence {


        return {

            realityId:
                state.realityId,

            observedAt:
                state.timestamp,

            awarenessLevel:
                state.awarenessLevel,

            activeEntities:
                state.activeEntities

        };

    }


}
'@ | Out-File `
"$path/RealityEnvironmentEvidenceAdapter.ts" `
-Encoding utf8



@'
export interface RealityEnvironmentIntelligenceBoundary {


    observe():

    unknown;


    readContext():

    unknown;


    produceEvidence():

    unknown;


}
'@ | Out-File `
"$path/RealityEnvironmentIntelligenceBoundary.ts" `
-Encoding utf8



@'
export const RealityEnvironmentIntelligencePolicy = {


    allowObservation:true,

    allowEvidence:true,

    allowMutation:false,

    allowAutonomousCommand:false


};
'@ | Out-File `
"$path/RealityEnvironmentIntelligencePolicy.ts" `
-Encoding utf8



@'
import {
    RealityEnvironmentEvidenceAdapter
}
from "../../src/core/spatial/reality/intelligence/RealityEnvironmentEvidenceAdapter";


const adapter =
    new RealityEnvironmentEvidenceAdapter();


const evidence =
    adapter.create({

        realityId:"test",

        awarenessLevel:1,

        activeEntities:0,

        environmentStatus:"active",

        timestamp:Date.now()

    });


if(!evidence.realityId){

    throw new Error(
        "Evidence generation failed"
    );

}


console.log(
"MCK-SPATIAL-RENDER-019.1 PASS"
);
'@ | Out-File `
"tests/spatial/reality/RealityEnvironmentContract.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[1/3] Evidence Contract Created"
Write-Host "[2/3] Governance Boundary Created"
Write-Host "[3/3] Build Validation"


npm run build


if($LASTEXITCODE -ne 0){

    Write-Host "BUILD FAILED"

    exit 1

}


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-019.1 COMPLETE ==="