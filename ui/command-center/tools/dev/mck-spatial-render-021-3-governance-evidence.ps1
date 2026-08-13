$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-021.3 ==="
Write-Host "Consciousness Synchronization Governance Evidence Layer"
Write-Host ""


$path="src/core/spatial/reality/synchronization/governance"
$test="tests/spatial/reality"


foreach($folder in @(
    $path,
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
export interface ConsciousnessSyncGovernanceEvidence {


    evidenceId:string;


    worldId:string;


    syncHealth:number;


    driftLevel:number;


    evolutionDirection:string;


    governanceState:
        | "HEALTHY"
        | "REVIEW"
        | "CRITICAL";


    createdAt:number;


}
'@ | Out-File `
"$path/ConsciousnessSyncGovernanceEvidence.ts" `
-Encoding utf8





@'
export interface ConsciousnessSyncGovernanceState {


    worldId:string;


    governanceReady:boolean;


    evidenceAvailable:boolean;


}
'@ | Out-File `
"$path/ConsciousnessSyncGovernanceState.ts" `
-Encoding utf8





@'
export const ConsciousnessSyncGovernancePolicy = {


    minimumHealth:0.5,


    maximumDrift:0.5,


    requireEvidence:true


};
'@ | Out-File `
"$path/ConsciousnessSyncGovernancePolicy.ts" `
-Encoding utf8





@'
import type {
ConsciousnessSyncGovernanceEvidence
}
from "./ConsciousnessSyncGovernanceEvidence";


import {
ConsciousnessSyncGovernancePolicy
}
from "./ConsciousnessSyncGovernancePolicy";



export class ConsciousnessSyncGovernanceAdapter {



    evaluate(
        health:number,
        drift:number,
        direction:string
    ):
    ConsciousnessSyncGovernanceEvidence {



        let state:
        "HEALTHY" |
        "REVIEW" |
        "CRITICAL";



        if(
            drift >
            ConsciousnessSyncGovernancePolicy.maximumDrift
        ){

            state="CRITICAL";

        }
        else if(
            health <
            ConsciousnessSyncGovernancePolicy.minimumHealth
        ){

            state="REVIEW";

        }
        else{

            state="HEALTHY";

        }



        return {


            evidenceId:
            "sync-governance-" + Date.now(),


            worldId:
            "mysticos-world",


            syncHealth:
            health,


            driftLevel:
            drift,


            evolutionDirection:
            direction,


            governanceState:
            state,


            createdAt:
            Date.now()


        };


    }


}
'@ | Out-File `
"$path/ConsciousnessSyncGovernanceAdapter.ts" `
-Encoding utf8





@'
import {
ConsciousnessSyncGovernanceAdapter
}
from "../../src/core/spatial/reality/synchronization/governance/ConsciousnessSyncGovernanceAdapter";


const adapter =
new ConsciousnessSyncGovernanceAdapter();



const evidence =
adapter.evaluate(

    0.8,

    0.1,

    "EVOLVING"

);



if(
!evidence.evidenceId
){

throw new Error(
"Governance evidence failed"
);

}



console.log(
"MCK-SPATIAL-RENDER-021.3 PASS"
);

'@ | Out-File `
"tests/spatial/reality/ConsciousnessSyncGovernanceEvidence.test.ts" `
-Encoding utf8





Write-Host ""
Write-Host "[1/3] Governance Evidence Contract Created"
Write-Host "[2/3] Governance Adapter Created"
Write-Host "[3/3] Build Validation"



npm run build



if($LASTEXITCODE -ne 0){

Write-Host "BUILD FAILED"

exit 1

}



Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-021.3 COMPLETE ==="