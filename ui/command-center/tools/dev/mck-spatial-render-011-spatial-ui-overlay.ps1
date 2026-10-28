$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-011 ==="
Write-Host "Reality Spatial UI Overlay Layer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/overlay",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/8] Overlay Contract"



@'
export type RealityOverlayType =

    | "entity"
    | "energy"
    | "intelligence"
    | "civilization";



export interface RealitySpatialOverlayState {


id:string;


type:RealityOverlayType;


visible:boolean;


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealitySpatialOverlayState.ts"



Write-Host "[2/8] Overlay Runtime"



@'
import type {

RealitySpatialOverlayState

} from "../contracts/RealitySpatialOverlayState";



export class RealitySpatialOverlayRuntime {


private overlays:
RealitySpatialOverlayState[]=[];



register(

overlay:RealitySpatialOverlayState

){

this.overlays.push(overlay);

}



getOverlays(){

return this.overlays;

}


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/overlay/RealitySpatialOverlayRuntime.ts"



Write-Host "[3/8] Create Spatial Label"



@'
import {

Html

} from "@react-three/drei";



interface Props {

children:any;

}



export function RealitySpatialLabel({

children

}:Props){


return (

<Html

distanceFactor={10}

>


<div

style={{

padding:"8px",

background:"rgba(0,0,0,0.6)",

borderRadius:"8px",

color:"white"

}}

>

{children}


</div>


</Html>

);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/overlay/RealitySpatialLabel.tsx"



Write-Host "[4/8] Entity Overlay"



@'
import {

RealitySpatialLabel

}

from "./RealitySpatialLabel";



interface Props {

name:string;

}



export function RealityEntityOverlay({

name

}:Props){


return (

<RealitySpatialLabel>

{name}

</RealitySpatialLabel>

);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/overlay/RealityEntityOverlay.tsx"



Write-Host "[5/8] Export"



@'
export {

RealitySpatialOverlayRuntime

}

from "./overlay/RealitySpatialOverlayRuntime";


export {

RealitySpatialLabel

}

from "./overlay/RealitySpatialLabel";


export {

RealityEntityOverlay

}

from "./overlay/RealityEntityOverlay";

'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[6/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-011",
 "name":"Reality Spatial UI Overlay Layer",
 "status":"implemented",
 "layer":"spatial-ui-overlay"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-011.json"



Write-Host "[7/8] Validation"



npx tsc --noEmit


if($LASTEXITCODE -ne 0){

throw "TypeScript failed"

}



npm run build


if($LASTEXITCODE -ne 0){

throw "Build failed"

}



Write-Host "[8/8] Architecture"



npx tsx tools/architecture/run.ts


if($LASTEXITCODE -ne 0){

throw "Architecture failed"

}



Write-Host ""
Write-Host "MCK-SPATIAL-RENDER-011 COMPLETE"