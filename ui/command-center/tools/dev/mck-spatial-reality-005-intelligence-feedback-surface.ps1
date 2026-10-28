$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-005 ==="
Write-Host "Reality Intelligence Feedback Surface"
Write-Host ""


$dirs=@(

"src/core/spatial/reality/feedback",
"src/core/spatial/reality/feedback/runtime",
"src/core/spatial/reality/feedback/intelligence",
"src/core/spatial/reality/feedback/tests",
"src/ui/mystic-space/intelligence/reality"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}


Write-Host "[1/6] Reality Feedback Signal"



@'
export interface RealityFeedbackSignal {


presenceId:string;


signal:
 | "stable"
 | "changing"
 | "unstable";


confidence:number;


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/feedback/RealityFeedbackSignal.ts"



@'
export interface RealityFeedbackState {


presenceId:string;


status:
 | "stable"
 | "changing"
 | "unstable";


confidence:number;


active:boolean;


}
'@ | Set-Content `
"src/core/spatial/reality/feedback/RealityFeedbackState.ts"



Write-Host "[2/6] Runtime Engine"



@'
import type {
RealityFeedbackSignal
}
from "../RealityFeedbackSignal";


import type {
RealityFeedbackState
}
from "../RealityFeedbackState";


export class RealityFeedbackRuntimeEngine {


process(
signal:RealityFeedbackSignal
):RealityFeedbackState{


return {

presenceId:
signal.presenceId,


status:
signal.signal,


confidence:
signal.confidence,


active:true

};


}

}
'@ | Set-Content `
"src/core/spatial/reality/feedback/runtime/RealityFeedbackRuntimeEngine.ts"



Write-Host "[3/6] Intelligence Adapter"



@'
import type {
RealityFeedbackState
}
from "../RealityFeedbackState";


export interface RealityFeedbackIntelligenceState {


presenceId:string;


level:
"low"
|"medium"
|"high";


confidence:number;

}



export class RealityFeedbackIntelligenceAdapter {


static adapt(
state:RealityFeedbackState
)
:RealityFeedbackIntelligenceState{


return {

presenceId:
state.presenceId,


level:
state.confidence > 0.7
?"high"
:
state.confidence > 0.3
?"medium"
:
"low",


confidence:
state.confidence

};


}

}
'@ | Set-Content `
"src/core/spatial/reality/feedback/intelligence/RealityFeedbackIntelligenceAdapter.ts"



Write-Host "[4/6] UI Surface Contract"



@'
export interface RealityFeedbackSurfaceState {


presenceId:string;


intelligence:
"low"
|"medium"
|"high";


confidence:number;


visible:boolean;

}
'@ | Set-Content `
"src/ui/mystic-space/intelligence/reality/RealityFeedbackSurfaceState.ts"



Write-Host "[5/6] Evidence"



New-Item `
-ItemType Directory `
-Force `
"tools/dev/evidence" | Out-Null



@"
{
 "mck":"MCK-SPATIAL-REALITY-005",
 "name":"Reality Intelligence Feedback Surface",
 "status":"implemented"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-reality-005.json"



Write-Host "[6/6] Validation"



npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-005 COMPLETE"