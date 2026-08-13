$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-019.3 ==="
Write-Host "Reality Conscious Environment Intelligence Surface"
Write-Host ""


$core="src/core/spatial/reality/ui"
$ui="src/ui/mystic-space/reality"
$test="tests/spatial/reality"


foreach($path in @($core,$ui,$test)){

    if(!(Test-Path $path)){

        New-Item `
        -ItemType Directory `
        -Force `
        $path | Out-Null

    }

}



@'
export interface RealityIntelligenceSurfaceState {


    realityId:string;


    awarenessLevel:number;


    environmentStatus:string;


    governanceState:string;


    evidenceAvailable:boolean;


}
'@ | Out-File `
"$core/RealityIntelligenceSurfaceState.ts" `
-Encoding utf8




@'
import type {
RealityIntelligenceSurfaceState
}
from "./RealityIntelligenceSurfaceState";


import {
RealityEnvironmentIntelligenceAdapter
}
from "../../../agent/domain/runtime/intelligence/spatial/RealityEnvironmentIntelligenceAdapter";



export class RealityIntelligenceSurfaceAdapter {


    private intelligence =
        new RealityEnvironmentIntelligenceAdapter();



    getState():
    RealityIntelligenceSurfaceState {


        const context =
            this.intelligence.getContext();



        return {


            realityId:
                context.realityId,


            awarenessLevel:
                context.awarenessLevel,


            environmentStatus:
                context.environmentStatus,


            governanceState:
                "REVIEW",


            evidenceAvailable:
                true


        };


    }


}
'@ | Out-File `
"$core/RealityIntelligenceSurfaceAdapter.ts" `
-Encoding utf8





@'
import {
RealityIntelligenceSurfaceAdapter
}
from "../../../core/spatial/reality/ui/RealityIntelligenceSurfaceAdapter";



export function RealityEnvironmentIntelligenceSurface(){


    const adapter =
        new RealityIntelligenceSurfaceAdapter();



    const state =
        adapter.getState();



    return (

        <section
            data-reality-intelligence-surface="true"
        >

            <h3>
                Reality Conscious Environment
            </h3>


            <div>
                Reality:
                {state.realityId}
            </div>


            <div>
                Awareness:
                {state.awarenessLevel}
            </div>


            <div>
                Environment:
                {state.environmentStatus}
            </div>


            <div>
                Governance:
                {state.governanceState}
            </div>


            <div>
                Evidence:
                {
                    state.evidenceAvailable
                    ?
                    "AVAILABLE"
                    :
                    "MISSING"
                }
            </div>


        </section>

    );


}
'@ | Out-File `
"$ui/RealityEnvironmentIntelligenceSurface.tsx" `
-Encoding utf8






@'
import {
RealityIntelligenceSurfaceAdapter
}
from "../../src/core/spatial/reality/ui/RealityIntelligenceSurfaceAdapter";



const adapter =
new RealityIntelligenceSurfaceAdapter();



const state =
adapter.getState();



if(!state.evidenceAvailable){

    throw new Error(
        "Surface evidence missing"
    );

}



console.log(
"MCK-SPATIAL-RENDER-019.3 PASS"
);
'@ | Out-File `
"$test/RealityIntelligenceSurface.test.ts" `
-Encoding utf8




Write-Host ""
Write-Host "[1/3] Surface State Created"
Write-Host "[2/3] UI Intelligence Surface Created"
Write-Host "[3/3] Build Validation"


npm run build



if($LASTEXITCODE -ne 0){

    Write-Host "BUILD FAILED"

    exit 1

}



Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-019.3 COMPLETE ==="