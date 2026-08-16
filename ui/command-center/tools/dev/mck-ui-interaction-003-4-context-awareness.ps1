$root="src/ui/temple/interaction/context"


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
export type TempleContextZone =

    | "TEMPLE"
    | "FOUNDER"
    | "COMMAND"
    | "INTELLIGENCE";


export type TempleContextActivity =

    | "VIEW"
    | "FOCUS"
    | "INTERACT";



export interface TempleInteractionContext {


    surfaceId:string;


    zone:TempleContextZone;


    activity:TempleContextActivity;


    timestamp:number;

}
'@ |
Set-Content `
"$root/TempleContextAwarenessContract.ts"





@'
import type {

TempleInteractionContext

}

from "./TempleContextAwarenessContract";



class TempleContextAwarenessLayer {



private current?:
TempleInteractionContext;




observe(

surfaceId:string,

zone:
TempleInteractionContext["zone"],

activity:
TempleInteractionContext["activity"]

){



this.current={


surfaceId,


zone,


activity,


timestamp:

Date.now()


};



return this.current;



}





getCurrent(){

return this.current;

}



reset(){

this.current=undefined;

}



}



export const templeContextAwarenessLayer =

new TempleContextAwarenessLayer();
'@ |
Set-Content `
"$root/TempleContextAwarenessLayer.ts"






@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeContextAwarenessLayer

}

from "../TempleContextAwarenessLayer";



describe(

"MCK-UI-INTERACTION-003.4 Context Awareness",

()=>{


it(

"tracks temple interaction context",

()=>{


const result =

templeContextAwarenessLayer.observe(

"temple-main",

"TEMPLE",

"FOCUS"

);



expect(

result.zone

)

.toBe(

"TEMPLE"

);



expect(

result.activity

)

.toBe(

"FOCUS"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleContextAwarenessLayer.test.ts"