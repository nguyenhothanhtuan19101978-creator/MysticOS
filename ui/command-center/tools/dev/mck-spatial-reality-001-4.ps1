# ==================================================
# MCK-SPATIAL-REALITY-001.4
# Living Motion Layer
# ==================================================


$root = "src/ui/mystic-space/reality"


Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-001.4 ==="



New-Item `
-ItemType Directory `
-Force `
-Path $root | Out-Null



@'
export interface SpatialMotionState {


active:boolean;


pulse:number;


floatOffset:number;


rotation:number;


}



export const defaultMotionState:

SpatialMotionState = {


active:true,


pulse:1,


floatOffset:0,


rotation:0


};



export class SpatialMotionRuntime {



private state:

SpatialMotionState;



constructor(){

this.state = defaultMotionState;

}



getState(){

return this.state;

}



update(

time:number

){


this.state = {


...this.state,


pulse:

1 + Math.sin(time / 800) * 0.05,



floatOffset:

Math.sin(time / 1200) * 8,



rotation:

Math.sin(time / 2000) * 2


};


}



}



export const mysticMotionRuntime =

new SpatialMotionRuntime();

'@ | Out-File `
-Encoding utf8 `
"$root/SpatialMotionRuntime.ts"



@'
import {

useEffect,

useState

} from "react";



import {

mysticMotionRuntime

}

from "./SpatialMotionRuntime";




export function useSpatialMotion(){



const [

motion,

setMotion

]

=

useState(

mysticMotionRuntime.getState()

);



useEffect(()=>{


let frame:number;



function loop(

time:number

){


mysticMotionRuntime.update(time);



setMotion(

{

...mysticMotionRuntime.getState()

}

);



frame=requestAnimationFrame(loop);



}



frame=requestAnimationFrame(loop);



return ()=>cancelAnimationFrame(frame);



},[]);



return motion;


}
'@ | Out-File `
-Encoding utf8 `
"$root/useSpatialMotion.ts"



@'
import type {

ReactNode

} from "react";


import {

useSpatialMotion

}

from "./useSpatialMotion";



interface Props {


children:ReactNode;


}



export function LivingMotionLayer({

children

}:Props){



const motion =

useSpatialMotion();



return (


<div


data-living-motion-layer="true"



style={{


position:"relative",


width:"100%",


height:"100%",



transform:


`

translateY(${motion.floatOffset}px)

rotateY(${motion.rotation}deg)

scale(${motion.pulse})

`,



transformStyle:

"preserve-3d"



}}



>


{children}


</div>


);


}
'@ | Out-File `
-Encoding utf8 `
"$root/LivingMotionLayer.tsx"



Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-001.4 COMPLETE"