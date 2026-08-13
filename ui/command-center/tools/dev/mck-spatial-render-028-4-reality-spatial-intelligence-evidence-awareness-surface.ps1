# ============================================================
# MCK-SPATIAL-RENDER-028.4
# Reality Spatial Intelligence Evidence Awareness Surface
# ============================================================

Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-028.4 ==="
Write-Host "Reality Spatial Intelligence Evidence Awareness Surface"
Write-Host ""

$root="src/ui/mystic-space/render3d/spatial-intelligence-evidence"


Write-Host "[1/5] Evidence Awareness Contract Created"

New-Item `
-path "$root/contracts" `
-itemType Directory `
-force | Out-Null


@"
export interface RealitySpatialIntelligenceEvidenceState {

    evidenceId:string;

    awarenessLevel:number;

    evidenceScore:number;

    observationState:string;

    confidence:number;

}
"@ | Out-File `
"$root/contracts/RealitySpatialIntelligenceEvidenceState.ts" `
-Encoding utf8



Write-Host "[2/5] Evidence Awareness Runtime Created"

New-Item `
-path "$root/runtime" `
-itemType Directory `
-force | Out-Null


@"
import type {

RealitySpatialIntelligenceEvidenceState

}

from "../contracts/RealitySpatialIntelligenceEvidenceState";


export class RealitySpatialIntelligenceEvidenceRuntime {


observe(

awareness:number,

feedback:number,

memory:number

):RealitySpatialIntelligenceEvidenceState {


const score =

(

awareness +

feedback +

memory

)

/3;


let state="OBSERVING";


if(score >= 0.8){

state="CONFIRMED";

}
else if(score >= 0.5){

state="ANALYZING";

}



return {


evidenceId:

"spatial-intelligence-awareness-evidence",


awarenessLevel:

awareness,


evidenceScore:

score,


observationState:

state,


confidence:

score


};


}


}
"@ | Out-File `
"$root/runtime/RealitySpatialIntelligenceEvidenceRuntime.ts" `
-Encoding utf8



Write-Host "[3/5] Evidence Awareness Projection Created"

New-Item `
-path "$root/projection" `
-itemType Directory `
-force | Out-Null


@"
import {

RealitySpatialIntelligenceEvidenceRuntime

}

from "../runtime/RealitySpatialIntelligenceEvidenceRuntime";


interface Props {

awareness?:number;

feedback?:number;

memory?:number;

}


export function RealitySpatialIntelligenceEvidenceProjection({

awareness=0.9,

feedback=0.9,

memory=0.9

}:Props){


const evidence =

new RealitySpatialIntelligenceEvidenceRuntime()

.observe(

awareness,

feedback,

memory

);



return (

<group

data-spatial-evidence-awareness="true"

data-observation-state={

evidence.observationState

}

data-confidence={

evidence.confidence

}

data-evidence-score={

evidence.evidenceScore

}

>


</group>

);


}
"@ | Out-File `
"$root/projection/RealitySpatialIntelligenceEvidenceProjection.tsx" `
-Encoding utf8



Write-Host "[4/5] Evidence Awareness Test Created"

New-Item `
-path "$root/tests" `
-itemType Directory `
-force | Out-Null


@"
import {

test,

expect

}

from "vitest";


import {

RealitySpatialIntelligenceEvidenceRuntime

}

from "../runtime/RealitySpatialIntelligenceEvidenceRuntime";


test(

"spatial intelligence evidence reaches confirmed state",

()=>{


const state =

new RealitySpatialIntelligenceEvidenceRuntime()

.observe(

1,

1,

1

);



expect(

state.observationState

)

.toBe(

"CONFIRMED"

);


}

);
"@ | Out-File `
"$root/tests/RealitySpatialIntelligenceEvidence.test.ts" `
-Encoding utf8



Write-Host "[5/5] Build Validation"

$env:NODE_OPTIONS="--max-old-space-size=4096"

npm run build


if($LASTEXITCODE -ne 0){

Write-Host ""
Write-Host "BUILD FAILED"
exit 1

}


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-028.4 COMPLETE ==="