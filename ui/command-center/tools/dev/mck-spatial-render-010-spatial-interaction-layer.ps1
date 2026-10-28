$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-010 ==="
Write-Host "Reality Spatial Interaction Layer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/interaction",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/8] Interaction Contract"



@'
export type RealityInteractionType =

    | "hover"
    | "select"
    | "focus";



export interface RealityInteractionEvent {


entityId:string;


type:RealityInteractionType;


timestamp:number;


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealityInteractionEvent.ts"



Write-Host "[2/8] Interaction Runtime"



@'
import type {

RealityInteractionEvent

} from "../contracts/RealityInteractionEvent";



export class RealitySpatialInteractionRuntime {


private events:
RealityInteractionEvent[]=[];



dispatch(

event:RealityInteractionEvent

){

this.events.push(event);

}



getEvents(){

return this.events;

}


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/interaction/RealitySpatialInteractionRuntime.ts"



Write-Host "[3/8] Interactive Entity"



@'
interface Props {

id:string;

children:any;

onSelect?:()=>void;

}



export function RealityInteractiveEntity({

id,

children,

onSelect

}:Props){



return (


<group

userData={{

entityId:id

}}


onClick={()=>{


onSelect?.();


}}


>


{children}


</group>


);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/interaction/RealityInteractiveEntity.tsx"



Write-Host "[4/8] Hover Surface"



@'
interface Props {

children:any;

}



export function RealityHoverSurface({

children

}:Props){


return (

<group

onPointerOver={(event)=>{


event.stopPropagation();


}}


>


{children}


</group>

);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/interaction/RealityHoverSurface.tsx"



Write-Host "[5/8] Export"



@'
export {

RealitySpatialInteractionRuntime

}

from "./interaction/RealitySpatialInteractionRuntime";


export {

RealityInteractiveEntity

}

from "./interaction/RealityInteractiveEntity";


export {

RealityHoverSurface

}

from "./interaction/RealityHoverSurface";

'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[6/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-010",
 "name":"Reality Spatial Interaction Layer",
 "status":"implemented",
 "layer":"spatial-interaction-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-010.json"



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
Write-Host "MCK-SPATIAL-RENDER-010 COMPLETE"