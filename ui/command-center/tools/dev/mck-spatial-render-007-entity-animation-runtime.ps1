$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-007 ==="
Write-Host "Reality Entity Animation Runtime"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/animation",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/8] Animation Contract"



@'
export type RealityAnimationType =

    | "pulse"
    | "float"
    | "rotate"
    | "energy";



export interface RealityEntityAnimationState {


entityId:string;


animation:RealityAnimationType;


speed:number;


intensity:number;


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealityEntityAnimationState.ts"



Write-Host "[2/8] Animation Runtime"



@'
import type {

RealityEntityAnimationState

} from "../contracts/RealityEntityAnimationState";



export class RealityEntityAnimationRuntime {


private animations:
RealityEntityAnimationState[]=[];



register(

animation:RealityEntityAnimationState

){

this.animations.push(animation);

}



getAnimations(){

return this.animations;

}


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/animation/RealityEntityAnimationRuntime.ts"



Write-Host "[3/8] Frame Animation Hook"



@'
import {

useFrame

} from "@react-three/fiber";



import {

useRef

} from "react";



export function useRealityAnimation(){


const time =
useRef(0);



useFrame((_,delta)=>{


time.current += delta;



});



return time;


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/animation/useRealityAnimation.ts"



Write-Host "[4/8] Entity Motion Component"



@'
import {

useRef

} from "react";


import {

useFrame

} from "@react-three/fiber";



interface Props {

children:any;

}



export function RealityAnimatedEntity({

children

}:Props){


const ref =
useRef<any>();



useFrame(({clock})=>{


if(ref.current){

ref.current.rotation.y =
clock.elapsedTime * 0.2;


}


});



return (


<group ref={ref}>

{children}

</group>


);


}
'@ | Set-Content `
"src/ui/mystic-space/render3d/animation/RealityAnimatedEntity.tsx"



Write-Host "[5/8] Export"



@'
export {

RealityEntityAnimationRuntime

}

from "./animation/RealityEntityAnimationRuntime";


export {

RealityAnimatedEntity

}

from "./animation/RealityAnimatedEntity";


export {

useRealityAnimation

}

from "./animation/useRealityAnimation";
'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[6/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-007",
 "name":"Reality Entity Animation Runtime",
 "status":"implemented",
 "layer":"entity-animation-runtime"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-007.json"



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
Write-Host "MCK-SPATIAL-RENDER-007 COMPLETE"