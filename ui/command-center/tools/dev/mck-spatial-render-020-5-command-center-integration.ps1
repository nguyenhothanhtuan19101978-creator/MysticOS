$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-020.5 ==="
Write-Host "Living Environment Intelligence Command Center Integration"
Write-Host ""


$command="src/core/spatial/reality/living/command"
$ui="src/ui/mystic-space/reality"
$test="tests/spatial/reality"


foreach($folder in @(
    $command,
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
export interface RealityLivingCommandCenterState {


    realityId:string;


    intelligenceStatus:
        | "ACTIVE"
        | "INACTIVE";


    evidenceStatus:
        | "AVAILABLE"
        | "MISSING";


    evolutionState:string;


}
'@ | Out-File `
"$command/RealityLivingCommandCenterState.ts" `
-Encoding utf8





@'
import type {
RealityLivingCommandCenterState
}
from "./RealityLivingCommandCenterState";


import {
RealityLivingEvidenceAdapter
}
from "../evidence/RealityLivingEvidenceAdapter";



export class RealityLivingCommandCenterAdapter {


    private evidence =
        new RealityLivingEvidenceAdapter();



    getState():
    RealityLivingCommandCenterState {


        const data =
            this.evidence.generate();



        return {


            realityId:
                data.realityId,


            intelligenceStatus:
                "ACTIVE",


            evidenceStatus:
                data.governanceReady
                ?
                "AVAILABLE"
                :
                "MISSING",


            evolutionState:
                data.evolutionState


        };


    }


}
'@ | Out-File `
"$command/RealityLivingCommandCenterAdapter.ts" `
-Encoding utf8





@'
import {
RealityLivingCommandCenterAdapter
}
from "./RealityLivingCommandCenterAdapter";



export class RealityLivingCommandCenterProvider {


    private adapter =
        new RealityLivingCommandCenterAdapter();



    provide(){

        return this.adapter.getState();

    }


}
'@ | Out-File `
"$command/RealityLivingCommandCenterProvider.ts" `
-Encoding utf8






@'
import {
RealityLivingCommandCenterProvider
}
from "../../../core/spatial/reality/living/command/RealityLivingCommandCenterProvider";



export function RealityLivingCommandCenterPanel(){


    const provider =
        new RealityLivingCommandCenterProvider();



    const state =
        provider.provide();



    return (

        <section
        data-reality-command-center="true"
        >

            <h3>
                Reality Living Intelligence
            </h3>


            <div>
                Reality:
                {state.realityId}
            </div>


            <div>
                Intelligence:
                {state.intelligenceStatus}
            </div>


            <div>
                Evidence:
                {state.evidenceStatus}
            </div>


            <div>
                Evolution:
                {state.evolutionState}
            </div>


        </section>

    );


}
'@ | Out-File `
"$ui/RealityLivingCommandCenterPanel.tsx" `
-Encoding utf8





@'
import {
RealityLivingCommandCenterProvider
}
from "../../src/core/spatial/reality/living/command/RealityLivingCommandCenterProvider";


const provider =
new RealityLivingCommandCenterProvider();



const state =
provider.provide();



if(
state.intelligenceStatus !== "ACTIVE"
){

throw new Error(
"Command Center integration failed"
);

}


console.log(
"MCK-SPATIAL-RENDER-020.5 PASS"
);

'@ | Out-File `
"tests/spatial/reality/RealityLivingCommandCenterIntegration.test.ts" `
-Encoding utf8





Write-Host ""
Write-Host "[1/3] Command Center Contract Created"
Write-Host "[2/3] Reality Command Surface Created"
Write-Host "[3/3] Build Validation"



npm run build



if($LASTEXITCODE -ne 0){

    Write-Host "BUILD FAILED"

    exit 1

}



Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-020.5 COMPLETE ==="