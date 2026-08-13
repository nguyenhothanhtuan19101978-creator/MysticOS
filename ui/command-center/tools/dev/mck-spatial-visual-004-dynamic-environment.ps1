$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-004 ==="
Write-Host "Spatial Dynamic Environment Layer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/reality-canvas/environment",
"src/ui/mystic-space/reality-canvas/environment/runtime",
"src/ui/mystic-space/reality-canvas/environment/renderers",
"src/ui/mystic-space/reality-canvas/environment/contracts",
"src/ui/mystic-space/reality-canvas/environment/tests",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/7] Environment Contract"



@'
export interface SpatialEnvironmentState {


worldId:string;


atmosphere:
| "calm"
| "active"
| "evolving";


lightIntensity:number;


motionLevel:number;


timestamp:number;


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/environment/contracts/SpatialEnvironmentState.ts"



Write-Host "[2/7] Atmosphere Contract"



@'
export interface SpatialAtmosphereDescriptor {


worldId:string;


energy:number;


mood:string;


}


'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/environment/contracts/SpatialAtmosphereDescriptor.ts"



Write-Host "[3/7] Environment Runtime"



@'
import type {
SpatialAtmosphereDescriptor
}
from "../contracts/SpatialAtmosphereDescriptor";


export class SpatialEnvironmentRuntime {


generate(
environment:SpatialAtmosphereDescriptor
){


return {


worldId:
environment.worldId,


atmosphere:
environment.energy > 0.7
?
"evolving"
:
environment.energy > 0.4
?
"active"
:
"calm",


lightIntensity:
environment.energy,


motionLevel:
environment.energy * 0.8,


timestamp:
Date.now()


};


}

}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/environment/runtime/SpatialEnvironmentRuntime.ts"



Write-Host "[4/7] Environment Renderer"



@'
import {
SpatialEnvironmentRuntime
}
from "../runtime/SpatialEnvironmentRuntime";


export function SpatialEnvironmentRenderer(){


const runtime =
new SpatialEnvironmentRuntime();



const environment =
runtime.generate({

worldId:
"mystic-world",


energy:
0.85,


mood:
"living"

});



return (

<div

data-environment-layer="true"

>


🌌 Mystic Environment


<div>

Atmosphere:
{environment.atmosphere}

</div>


<div>

Light:
{environment.lightIntensity}

</div>


<div>

Motion:
{environment.motionLevel}

</div>


</div>

);


}
'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/environment/renderers/SpatialEnvironmentRenderer.tsx"



Write-Host "[5/7] Export"



@'
export {
SpatialEnvironmentRenderer
}
from "./renderers/SpatialEnvironmentRenderer";


export {
SpatialEnvironmentRuntime
}
from "./runtime/SpatialEnvironmentRuntime";

'@ | Set-Content `
"src/ui/mystic-space/reality-canvas/environment/index.ts"



Write-Host "[6/7] Evidence"



@"
{
 "mck":"MCK-SPATIAL-VISUAL-004",
 "name":"Spatial Dynamic Environment Layer",
 "status":"implemented",
 "layer":"environment-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-visual-004.json"



Write-Host "[7/7] Validation"



npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-004 COMPLETE"