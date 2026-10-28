# ==================================================
# MCK-SPATIAL-REALITY-001.5
# Spatial Interaction Gateway
# ==================================================


$root = "src/ui/mystic-space/reality"


Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-001.5 ==="



New-Item `
-ItemType Directory `
-Force `
-Path $root | Out-Null



@'
export type SpatialInteractionType =

    | "focus"

    | "enter"

    | "select"

    | "activate";




export interface SpatialInteractionEvent {


objectId:string;


type:SpatialInteractionType;


payload?:unknown;


}




export class SpatialInteractionGateway {



private listeners:

Array<

(event:SpatialInteractionEvent)=>void

>

= [];





subscribe(

listener:(event:SpatialInteractionEvent)=>void

){


this.listeners.push(listener);



return ()=>{


this.listeners =

this.listeners.filter(

item=>item!==listener

);



};


}




dispatch(

event:SpatialInteractionEvent

){



this.listeners.forEach(

listener=>listener(event)

);



}



}



export const spatialInteractionGateway =

new SpatialInteractionGateway();

'@ | Out-File `
-Encoding utf8 `
"$root/SpatialInteractionGateway.ts"



@'
import {

ReactNode,

useEffect

}

from "react";


import type {

SpatialInteractionEvent

}

from "./SpatialInteractionGateway";


import {

spatialInteractionGateway

}

from "./SpatialInteractionGateway";




interface Props {


children:ReactNode;


onInteraction?:

(

event:SpatialInteractionEvent

)=>void;


}




export function SpatialInteractionProvider({

children,

onInteraction

}:Props){



useEffect(()=>{


if(!onInteraction)

return;



return spatialInteractionGateway.subscribe(

onInteraction

);



},[onInteraction]);




return (

<>

{children}

</>

);


}
'@ | Out-File `
-Encoding utf8 `
"$root/SpatialInteractionProvider.tsx"



@'
import {

spatialInteractionGateway

}

from "./SpatialInteractionGateway";



export function useSpatialInteraction(){



function interact(

objectId:string,

type:any,

payload?:unknown

){



spatialInteractionGateway.dispatch({


objectId,


type,


payload



});



}



return {


interact


};



}
'@ | Out-File `
-Encoding utf8 `
"$root/useSpatialInteraction.ts"



Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-001.5 COMPLETE"