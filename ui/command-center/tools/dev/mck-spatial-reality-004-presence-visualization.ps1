$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-004 ==="
Write-Host "Reality Presence Visualization Layer"
Write-Host ""


$root = Get-Location


$paths = @(

"src/core/spatial/reality/presence",
"src/core/spatial/reality/presence/runtime",
"src/core/spatial/reality/presence/bridge",
"src/core/spatial/reality/presence/visualization",
"src/ui/mystic-space/reality"

)


foreach($p in $paths){

    New-Item `
    -ItemType Directory `
    -Force `
    $p | Out-Null

}



Write-Host "[1/6] Reality Presence Contract"



@'
export interface RealityPresenceContract {

    id:string;

    realmId:string;

    spatial:{
        x:number;
        y:number;
        z:number;
    };


    visual:{

        visible:boolean;

        intensity:number;

        aura:number;

    };


    state:
        | "manifested"
        | "transitioning"
        | "hidden";

}
'@ | Set-Content `
"src/core/spatial/reality/presence/RealityPresenceContract.ts"



@'
export interface RealityPresenceState {

    presenceId:string;

    active:boolean;

    timestamp:number;

    contract:{

        realmId:string;

        state:
        | "manifested"
        | "transitioning"
        | "hidden";

    };

}
'@ | Set-Content `
"src/core/spatial/reality/presence/RealityPresenceState.ts"



Write-Host "[2/6] Runtime Binding"



@'
import type {
RealityPresenceContract
}
from "../RealityPresenceContract";


import type {
RealityPresenceState
}
from "../RealityPresenceState";


export class RealityPresenceRuntimeBinding {


bind(
presence:RealityPresenceContract
):RealityPresenceState{


return {

presenceId:
presence.id,


active:
presence.visual.visible,


timestamp:
Date.now(),


contract:{

realmId:
presence.realmId,


state:
presence.state

}

};


}

}
'@ | Set-Content `
"src/core/spatial/reality/presence/runtime/RealityPresenceRuntimeBinding.ts"



Write-Host "[3/6] MysticOS Presence Bridge"



@'
import type {
RealityPresenceState
}
from "../RealityPresenceState";


export interface MysticOSPresenceState {

id:string;

realmId:string;

aura:number;

intensity:number;

active:boolean;

}



export class MysticOSRealityPresenceBridge {


static connect(
state:RealityPresenceState
):MysticOSPresenceState{


return {

id:
state.presenceId,


realmId:
state.contract.realmId,


aura:1,


intensity:1,


active:
state.active

};


}

}
'@ | Set-Content `
"src/core/spatial/reality/presence/bridge/MysticOSRealityPresenceBridge.ts"



Write-Host "[4/6] Temple Visualization Adapter"



@'
import type {
MysticOSPresenceState
}
from "../bridge/MysticOSRealityPresenceBridge";


export interface TempleRealityVisualizationState {


presenceId:string;

visible:boolean;

aura:number;

light:number;

realmId:string;

}



export class TempleRealityVisualizationAdapter {


static adapt(
presence:MysticOSPresenceState
):TempleRealityVisualizationState{


return {

presenceId:
presence.id,


visible:
presence.active,


aura:
presence.aura,


light:
presence.intensity,


realmId:
presence.realmId

};


}

}
'@ | Set-Content `
"src/core/spatial/reality/presence/visualization/TempleRealityVisualizationAdapter.ts"



Write-Host "[5/6] UI Surface Binding"



@'
export interface RealityPresenceSurfaceState {

presenceId:string;

visible:boolean;

aura:number;

intensity:number;

realmId:string;

}
'@ | Set-Content `
"src/ui/mystic-space/reality/RealityPresenceSurfaceState.ts"



Write-Host "[6/6] Evidence"



New-Item `
-ItemType Directory `
-Force `
"tools/dev/evidence" | Out-Null



@"
{
    "mck":"MCK-SPATIAL-REALITY-004",
    "name":"Reality Presence Visualization Layer",
    "status":"implemented"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-reality-004.json"



Write-Host ""
Write-Host "=== VALIDATION ==="


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""

Write-Host "MCK-SPATIAL-REALITY-004 COMPLETE"