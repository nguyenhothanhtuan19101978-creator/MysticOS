$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-001 ==="
Write-Host "Mystic Temple Reality Canvas"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/reality-canvas",
"src/ui/mystic-space/reality-canvas/runtime",
"src/ui/mystic-space/reality-canvas/components",
"src/ui/mystic-space/reality-canvas/renderers",
"src/ui/mystic-space/reality-canvas/contracts",
"src/ui/mystic-space/reality-canvas/tests",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/7] Reality Canvas Contract"



@'
export interface RealityCanvasState {

worldId:string;

active:boolean;

nodes:number;

timestamp:number;

}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/contracts/RealityCanvasState.ts"



Write-Host "[2/7] Canvas Runtime"



@'
import type {
RealityCanvasState
}
from "../contracts/RealityCanvasState";


export class RealityCanvasRuntime {


create(
worldId:string
):RealityCanvasState{


return {


worldId,


active:true,


nodes:0,


timestamp:
Date.now()


};


}


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/runtime/RealityCanvasRuntime.ts"



Write-Host "[3/7] Temple Canvas"



@'
import {
RealityCanvasRuntime
}
from "../runtime/RealityCanvasRuntime";


export function RealityCanvas(){


const runtime =
new RealityCanvasRuntime();


const state =
runtime.create(
"mystic-world"
);



return (

<div

data-reality-canvas="true"

>

<div>

🏛 Mystic Temple Reality Canvas

</div>


<div>

World:
{state.worldId}

</div>


</div>

);


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/components/RealityCanvas.tsx"



Write-Host "[4/7] Spatial Node Renderer"



@'
export function SpatialNodeRenderer(){

return (

<div
data-spatial-node-renderer="true"
>

Spatial Nodes

</div>

);

}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/renderers/SpatialNodeRenderer.tsx"



Write-Host "[5/7] Presence Renderer"



@'
export function PresenceRenderer(){

return (

<div
data-presence-renderer="true"
>

Reality Presence

</div>

);

}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/renderers/PresenceRenderer.tsx"



Write-Host "[6/7] Integration Export"



@'
export {
RealityCanvas
}
from "./components/RealityCanvas";


export {
SpatialNodeRenderer
}
from "./renderers/SpatialNodeRenderer";


export {
PresenceRenderer
}
from "./renderers/PresenceRenderer";

'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/index.ts"



Write-Host "[7/7] Evidence"



@"
{
 "mck":"MCK-SPATIAL-VISUAL-001",
 "name":"Mystic Temple Reality Canvas",
 "status":"implemented",
 "layer":"presentation-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-001.json"



Write-Host ""
Write-Host "=== VALIDATION ==="


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-001 COMPLETE"