$root="src/ui/temple/interaction/live-event"


$folders=@(
    $root,
    "$root/tests"
)


foreach($folder in $folders){

    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Path $folder `
        | Out-Null

    }

}



@'
export type TempleLiveEventType =

    | "CLICK"
    | "FOCUS"
    | "SELECT"
    | "COMMAND"
    | "RESET";



export interface TempleLiveInteractionEvent {


    surfaceId:string;


    type:

    TempleLiveEventType;


    payload?:unknown;


    timestamp:number;


}
'@ |
Set-Content `
"$root/TempleInteractionLiveEventBridgeContract.ts"








@'
import type {

TempleLiveInteractionEvent,

TempleLiveEventType

}

from "./TempleInteractionLiveEventBridgeContract";



class TempleInteractionLiveEventBridge {



private listeners:

Array<

(event:TempleLiveInteractionEvent)=>void

>

=

[];





emit(

surfaceId:string,

type:TempleLiveEventType,

payload?:unknown

){


const event={


surfaceId,


type,


payload,


timestamp:

Date.now()


};



this.listeners.forEach(

listener=>

listener(event)

);



return event;


}





subscribe(

listener:

(event:TempleLiveInteractionEvent)=>void

){


this.listeners.push(listener);


return ()=>{


this.listeners=

this.listeners.filter(

item=>item!==listener

);


};


}





}



export const

templeInteractionLiveEventBridge

=

new TempleInteractionLiveEventBridge();
'@ |
Set-Content `
"$root/TempleInteractionLiveEventBridge.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionLiveEventBridge

}

from "../TempleInteractionLiveEventBridge";



describe(

"MCK-UI-INTERACTION-005.2 Live Event Bridge",

()=>{


it(

"emits live interaction event",

()=>{


const event =

templeInteractionLiveEventBridge.emit(

"temple-main",

"CLICK"

);



expect(

event.surfaceId

)

.toBe(

"temple-main"

);



expect(

event.type

)

toBe(

"CLICK"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionLiveEventBridge.test.ts"