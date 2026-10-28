$root="src/ui/temple/interaction/event-stream"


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
export type TempleInteractionEventType =

    | "FOCUS"
    | "OPEN"
    | "SELECT"
    | "RESET";



export interface TempleInteractionEvent {


    surfaceId:string;


    type:
    TempleInteractionEventType;


    payload?:unknown;


    timestamp:number;

}
'@ |
Set-Content `
"$root/TempleInteractionEventStreamContract.ts"





@'
import type {

TempleInteractionEvent,

TempleInteractionEventType

}

from "./TempleInteractionEventStreamContract";



type Listener =
(event:TempleInteractionEvent)=>void;



class TempleInteractionEventStream {


private listeners:

Listener[]=[];



emit(

surfaceId:string,

type:
TempleInteractionEventType,

payload?:unknown

){


const event:TempleInteractionEvent={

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

listener:Listener

){


this.listeners.push(listener);



return ()=>{


this.listeners=

this.listeners.filter(

item=>

item!==listener

);


};


}





clear(){

this.listeners=[];

}



}



export const templeInteractionEventStream =

new TempleInteractionEventStream();
'@ |
Set-Content `
"$root/TempleInteractionEventStream.ts"







@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionEventStream

}

from "../TempleInteractionEventStream";



describe(

"MCK-UI-INTERACTION-003.7 Event Stream",

()=>{


it(

"emits interaction event",

()=>{


let received:any;



templeInteractionEventStream.subscribe(

event=>{

received=event;

}

);



templeInteractionEventStream.emit(

"temple-main",

"OPEN"

);



expect(

received.type

)

.toBe(

"OPEN"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionEventStream.test.ts"