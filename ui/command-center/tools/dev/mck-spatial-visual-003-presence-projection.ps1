$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-003 ==="
Write-Host "Spatial Presence Projection Layer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/reality-canvas/presence",
"src/ui/mystic-space/reality-canvas/presence/runtime",
"src/ui/mystic-space/reality-canvas/presence/renderers",
"src/ui/mystic-space/reality-canvas/presence/contracts",
"src/ui/mystic-space/reality-canvas/presence/tests",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/7] Presence Contract"



@'
export interface SpatialPresenceState {


entityId:string;


identity:string;


auraLevel:number;


activity:
| "idle"
| "active"
| "evolving";


visible:boolean;


timestamp:number;


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/presence/contracts/SpatialPresenceState.ts"



Write-Host "[2/7] Presence Descriptor"



@'
export interface SpatialPresenceDescriptor {


entityId:string;


identity:string;


energy:number;


activity:string;


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/presence/contracts/SpatialPresenceDescriptor.ts"



Write-Host "[3/7] Presence Runtime"



@'
import type {
SpatialPresenceDescriptor
}
from "../contracts/SpatialPresenceDescriptor";


export class SpatialPresenceProjectionRuntime {


project(
presence:SpatialPresenceDescriptor
){


return {


entityId:
presence.entityId,


identity:
presence.identity,


auraLevel:
presence.energy,


activity:
presence.activity,


visible:true,


timestamp:
Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/presence/runtime/SpatialPresenceProjectionRuntime.ts"



Write-Host "[4/7] Presence Renderer"



@'
import {
SpatialPresenceProjectionRuntime
}
from "../runtime/SpatialPresenceProjectionRuntime";


export function SpatialPresenceRenderer(){


const runtime =
new SpatialPresenceProjectionRuntime();



const presence =
runtime.project({


entityId:"mystic-temple",


identity:"Temple Core",


energy:0.85,


activity:"active"


});



return (

<div

data-presence-layer="true"

data-entity-id={presence.entityId}

>


✨


{presence.identity}


<div>

Aura:
{presence.auraLevel}

</div>


</div>

);


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/presence/renderers/SpatialPresenceRenderer.tsx"



Write-Host "[5/7] Export Layer"



@'
export {
SpatialPresenceRenderer
}
from "./renderers/SpatialPresenceRenderer";


export {
SpatialPresenceProjectionRuntime
}
from "./runtime/SpatialPresenceProjectionRuntime";

'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/presence/index.ts"



Write-Host "[6/7] Evidence"



@"
{
 "mck":"MCK-SPATIAL-VISUAL-003",
 "name":"Spatial Presence Projection Layer",
 "status":"implemented",
 "layer":"presence-visualization"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-003.json"



Write-Host "[7/7] Validation"



npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts



Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-003 COMPLETE"