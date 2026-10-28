$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-012 ==="
Write-Host "Reality Avatar Presence Renderer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/avatar",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/8] Avatar Presence Contract"



@'
export type RealityPresenceState =

    | "dormant"
    | "active"
    | "awakened"
    | "transcendent";



export interface RealityAvatarPresenceState {


id:string;


presence:RealityPresenceState;


energy:number;


aura:number;


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealityAvatarPresenceState.ts"



Write-Host "[2/8] Presence Runtime"



@'
import type {

RealityAvatarPresenceState

} from "../contracts/RealityAvatarPresenceState";



export class RealityAvatarPresenceRuntime {


private state:
RealityAvatarPresenceState={


id:"mysticos-presence",


presence:"awakened",


energy:0.8,


aura:0.7


};



getState(){

return this.state;

}



update(

state:Partial<RealityAvatarPresenceState>

){

this.state={

...this.state,

...state

};

}


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/avatar/RealityAvatarPresenceRuntime.ts"



Write-Host "[3/8] Avatar Renderer"



@'
import {

Sphere

} from "@react-three/drei";



interface Props {


energy:number;


}



export function RealityAvatarPresenceRenderer({

energy

}:Props){



return (


<group>


<Sphere

args={[0.5,32,32]}

>

<meshStandardMaterial

emissive="#7755ff"

emissiveIntensity={energy}

color="#443388"

/>

</Sphere>



</group>


);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/avatar/RealityAvatarPresenceRenderer.tsx"



Write-Host "[4/8] Aura Projection"



@'
interface Props {

intensity:number;

}



export function RealityPresenceAura({

intensity

}:Props){


return (


<pointLight

color="#8866ff"

intensity={intensity}

distance={5}

/>


);


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/avatar/RealityPresenceAura.tsx"



Write-Host "[5/8] Export"



@'
export {

RealityAvatarPresenceRuntime

}

from "./avatar/RealityAvatarPresenceRuntime";


export {

RealityAvatarPresenceRenderer

}

from "./avatar/RealityAvatarPresenceRenderer";


export {

RealityPresenceAura

}

from "./avatar/RealityPresenceAura";

'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[6/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-012",
 "name":"Reality Avatar Presence Renderer",
 "status":"implemented",
 "layer":"avatar-presence-rendering"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-012.json"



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
Write-Host "MCK-SPATIAL-RENDER-012 COMPLETE"