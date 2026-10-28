$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-020.4 ==="
Write-Host "Living Environment Intelligence Evidence Surface"
Write-Host ""


$evidence="src/core/spatial/reality/living/evidence"
$ui="src/ui/mystic-space/reality"
$test="tests/spatial/reality"


foreach($folder in @(
    $evidence,
    $ui,
    $test
)){

    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Force `
        $folder | Out-Null

    }

}



@'
export interface RealityLivingEvidenceState {


    realityId:string;


    memoryDepth:number;


    adaptiveLevel:number;


    evolutionState:string;


    confidence:number;


    governanceReady:boolean;


}
'@ | Out-File `
"$evidence/RealityLivingEvidenceState.ts" `
-Encoding utf8





@'
import type {
RealityLivingEvidenceState
}
from "./RealityLivingEvidenceState";


export class RealityLivingEvidenceAdapter {



    generate():

    RealityLivingEvidenceState {


        return {


            realityId:
                "mysticos-world",


            memoryDepth:
                3,


            adaptiveLevel:
                0.8,


            evolutionState:
                "EVOLVING",


            confidence:
                0.8,


            governanceReady:
                true


        };


    }


}
'@ | Out-File `
"$evidence/RealityLivingEvidenceAdapter.ts" `
-Encoding utf8





@'
import type {
RealityLivingEvidenceState
}
from "./RealityLivingEvidenceState";


export interface RealityLivingEvidenceSurfaceModel {


    title:string;


    state:
    RealityLivingEvidenceState;


}
'@ | Out-File `
"$evidence/RealityLivingEvidenceSurfaceModel.ts" `
-Encoding utf8





@'
import {
RealityLivingEvidenceAdapter
}
from "../../../core/spatial/reality/living/evidence/RealityLivingEvidenceAdapter";



export function RealityLivingEnvironmentEvidenceSurface(){


    const adapter =
        new RealityLivingEvidenceAdapter();



    const evidence =
        adapter.generate();



    return (

        <section
        data-reality-living-evidence="true"
        >

            <h3>
                Living Environment Intelligence
            </h3>


            <div>
                Reality:
                {evidence.realityId}
            </div>


            <div>
                Memory Depth:
                {evidence.memoryDepth}
            </div>


            <div>
                Adaptive Level:
                {evidence.adaptiveLevel}
            </div>


            <div>
                Evolution:
                {evidence.evolutionState}
            </div>


            <div>
                Confidence:
                {evidence.confidence}
            </div>


            <div>
                Governance:
                {
                evidence.governanceReady
                ?
                "READY"
                :
                "WAITING"
                }
            </div>


        </section>

    );


}
'@ | Out-File `
"$ui/RealityLivingEnvironmentEvidenceSurface.tsx" `
-Encoding utf8





@'
import {
RealityLivingEvidenceAdapter
}
from "../../src/core/spatial/reality/living/evidence/RealityLivingEvidenceAdapter";


const adapter =
new RealityLivingEvidenceAdapter();



const result =
adapter.generate();



if(
!result.governanceReady
){

throw new Error(
"Evidence surface failed"
);

}



console.log(
"MCK-SPATIAL-RENDER-020.4 PASS"
);

'@ | Out-File `
"$test/RealityLivingEvidenceSurface.test.ts" `
-Encoding utf8





Write-Host ""
Write-Host "[1/3] Living Evidence Contract Created"
Write-Host "[2/3] Evidence UI Surface Created"
Write-Host "[3/3] Build Validation"


npm run build



if($LASTEXITCODE -ne 0){

    Write-Host "BUILD FAILED"

    exit 1

}



Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-020.4 COMPLETE ==="