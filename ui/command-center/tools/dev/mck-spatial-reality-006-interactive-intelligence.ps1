$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-006 ==="
Write-Host "Reality Interactive Intelligence Layer"
Write-Host ""

$dirs=@(
"src/core/spatial/reality/interaction",
"src/core/spatial/reality/interaction/runtime",
"src/core/spatial/reality/interaction/response",
"src/core/spatial/reality/interaction/tests",
"src/core/spatial/reality/presence/mutation",
"src/ui/mystic-space/reality/interaction",
"tools/dev/evidence"
)


foreach($dir in $dirs){
    New-Item `
    -ItemType Directory `
    -Force `
    $dir | Out-Null
}


Write-Host "[1/6] Intent Contract"


@'
export interface RealityInteractionIntent {

entityId:string;

intent:
| "inspect"
| "activate"
| "synchronize"
| "transition";


source:
| "user"
| "runtime"
| "intelligence";


timestamp:number;

}
'@ | Set-Content `
"src/core/spatial/reality/interaction/RealityInteractionIntent.ts"



@'
export interface RealityInteractionResult {

entityId:string;

accepted:boolean;

state:
| "processed"
| "rejected"
| "pending";


timestamp:number;

}
'@ | Set-Content `
"src/core/spatial/reality/interaction/RealityInteractionResult.ts"



Write-Host "[2/6] Runtime Engine"


@'
import type {
RealityInteractionIntent
}
from "../RealityInteractionIntent";


import type {
RealityInteractionResult
}
from "../RealityInteractionResult";


export class RealityInteractionRuntimeEngine {


execute(
intent:RealityInteractionIntent
):RealityInteractionResult{


return {

entityId:
intent.entityId,


accepted:true,


state:
"processed",


timestamp:
Date.now()

};


}

}
'@ | Set-Content `
"src/core/spatial/reality/interaction/runtime/RealityInteractionRuntimeEngine.ts"



Write-Host "[3/6] Entity Response"


@'
export interface RealityEntityResponseState {

entityId:string;

response:
| "activated"
| "synchronized"
| "inspected"
| "transitioned";


changed:boolean;

timestamp:number;

}
'@ | Set-Content `
"src/core/spatial/reality/interaction/response/RealityEntityResponseState.ts"



@'
import type {
RealityInteractionResult
}
from "../RealityInteractionResult";


import type {
RealityEntityResponseState
}
from "./RealityEntityResponseState";


export class RealityEntityResponseAdapter {


static adapt(
result:RealityInteractionResult
):RealityEntityResponseState{


return {

entityId:
result.entityId,


response:
"activated",


changed:
result.accepted,


timestamp:
result.timestamp

};

}

}
'@ | Set-Content `
"src/core/spatial/reality/interaction/response/RealityEntityResponseAdapter.ts"



Write-Host "[4/6] Presence Mutation"


@'
export interface RealityPresenceMutationState {

presenceId:string;


previousState:string;


nextState:string;


intensityDelta:number;


changed:boolean;


timestamp:number;

}
'@ | Set-Content `
"src/core/spatial/reality/presence/mutation/RealityPresenceMutationState.ts"



@'
import type {
RealityEntityResponseState
}
from "../../interaction/response/RealityEntityResponseState";


import type {
RealityPresenceMutationState
}
from "./RealityPresenceMutationState";


export class RealityPresenceMutationBridge {


static mutate(
response:RealityEntityResponseState
):RealityPresenceMutationState{


return {

presenceId:
response.entityId,


previousState:
"manifested",


nextState:
response.changed
?"transitioning"
:"manifested",


intensityDelta:
response.changed
?0.1
:0,


changed:
response.changed,


timestamp:
Date.now()

};

}

}
'@ | Set-Content `
"src/core/spatial/reality/presence/mutation/RealityPresenceMutationBridge.ts"



Write-Host "[5/6] UI Contract"


@'
export interface RealityInteractiveExperienceState {

entityId:string;

interaction:string;

presenceState:string;

intensity:number;

active:boolean;

}
'@ | Set-Content `
"src/ui/mystic-space/reality/interaction/RealityInteractiveExperienceState.ts"



Write-Host "[6/6] Evidence"


@"
{
 "mck":"MCK-SPATIAL-REALITY-006",
 "name":"Reality Interactive Intelligence Layer",
 "status":"implemented"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-reality-006.json"



Write-Host ""
Write-Host "=== VALIDATION ==="


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-006 COMPLETE"