$root="src/ui/temple/interaction/context-continuity"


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
export type TempleContextState =

    | "ACTIVE"
    | "PAUSED"
    | "RESTORED";



export interface TempleInteractionContext {


    surfaceId:string;


    intent:string;


    state:TempleContextState;


    timestamp:number;


}
'@ |
Set-Content `
"$root/TempleInteractionContextContinuityContract.ts"








@'
import type {

TempleInteractionContext

}

from "./TempleInteractionContextContinuityContract";



class TempleInteractionContextContinuityLayer {



private contexts:

Map<string,TempleInteractionContext>

=

new Map();






save(

context:

TempleInteractionContext

){


this.contexts.set(

context.surfaceId,

context

);


return context;


}






restore(

surfaceId:string

){


const current =

this.contexts.get(surfaceId);



if(!current){

return undefined;

}



const restored={


...current,


state:"RESTORED" as const,


timestamp:

Date.now()


};



this.contexts.set(

surfaceId,

restored

);



return restored;


}






clear(){

this.contexts.clear();

}



}



export const

templeInteractionContextContinuityLayer

=

new TempleInteractionContextContinuityLayer();
'@ |
Set-Content `
"$root/TempleInteractionContextContinuityLayer.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionContextContinuityLayer

}

from "../TempleInteractionContextContinuityLayer";



describe(

"MCK-UI-INTERACTION-005.5 Context Continuity",

()=>{


it(

"restores previous context",

()=>{


templeInteractionContextContinuityLayer.save({

surfaceId:"temple",


intent:"OPEN",


state:"ACTIVE",


timestamp:Date.now()

});



const result =

templeInteractionContextContinuityLayer.restore(

"temple"

);



expect(

result?.state

)

.toBe(

"RESTORED"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionContextContinuity.test.ts"