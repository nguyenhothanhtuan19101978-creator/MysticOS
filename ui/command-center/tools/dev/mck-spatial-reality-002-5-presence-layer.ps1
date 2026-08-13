# ==================================================
# MCK-SPATIAL-REALITY-002.5
# Spatial Presence Layer
# ==================================================

$root = "src/ui/mystic-space/reality"


Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-002.5 ==="



New-Item `
-ItemType Directory `
-Force `
-Path $root | Out-Null



@'
export type PresenceLevel =

    | "dormant"

    | "awakening"

    | "active"

    | "transcendent";




export interface SpatialPresenceState {


level:PresenceLevel;


intensity:number;


pulse:number;



}



export const defaultPresenceState:

SpatialPresenceState = {


level:"awakening",


intensity:0.8,


pulse:1



};



export class SpatialPresenceRuntime {



private state:

SpatialPresenceState;



constructor(){

this.state =

defaultPresenceState;

}



getState(){

return this.state;

}



pulse(

value:number

){


this.state = {


...this.state,


pulse:value



};


}



}



export const spatialPresenceRuntime =

new SpatialPresenceRuntime();

'@ | Out-File `
-Encoding utf8 `
"$root/SpatialPresenceRuntime.ts"



@'
import type {

ReactNode

} from "react";



import {

useEffect,

useState

}

from "react";


import {

spatialPresenceRuntime

}

from "./SpatialPresenceRuntime";



interface Props {


children:ReactNode;


}



export function SpatialPresenceLayer({

children

}:Props){



const [

presence,

setPresence

]

=

useState(

spatialPresenceRuntime.getState()

);



useEffect(()=>{


let frame:number;



function animate(

time:number

){



const pulse =

1 +

Math.sin(time / 900)

*

0.08;



spatialPresenceRuntime.pulse(

pulse

);



setPresence(

{

...spatialPresenceRuntime.getState()

}

);



frame=

requestAnimationFrame(

animate

);



}



frame=

requestAnimationFrame(

animate

);



return ()=>cancelAnimationFrame(frame);



},[]);





return (



<div


data-spatial-presence="true"



style={{


position:"relative",


width:"100%",


height:"100%",



filter:

`

drop-shadow(

0 0 ${

presence.pulse * 20

}px

rgba(120,160,255,0.45)

)

`



}}



>


{children}


</div>



);


}
'@ | Out-File `
-Encoding utf8 `
"$root/SpatialPresenceLayer.tsx"



Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-002.5 COMPLETE"