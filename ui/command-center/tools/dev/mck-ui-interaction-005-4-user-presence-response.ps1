$root="src/ui/temple/interaction/presence-response"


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
export type TempleUserPresenceState =

    | "ACTIVE"
    | "IDLE"
    | "FOCUSED"
    | "RETURNING"
    | "UNKNOWN";



export interface TemplePresenceResponse {


    surfaceId:string;


    presence:

    TempleUserPresenceState;


    response:string;


    timestamp:number;


}
'@ |
Set-Content `
"$root/TempleUserPresenceResponseContract.ts"








@'
import type {

TemplePresenceResponse,

TempleUserPresenceState

}

from "./TempleUserPresenceResponseContract";



class TempleInteractionUserPresenceResponseLayer {



evaluate(

surfaceId:string,

presence:

TempleUserPresenceState

):

TemplePresenceResponse {



let response:string;



switch(presence){


case "ACTIVE":

response="Interaction ready";


break;


case "FOCUSED":

response="Maintain focus";


break;


case "RETURNING":

response="Restore previous context";


break;


case "IDLE":

response="Reduce visual activity";


break;


default:

response="Waiting";


}



return {


surfaceId,


presence,


response,


timestamp:

Date.now()


};



}



}



export const

templeInteractionUserPresenceResponseLayer

=

new TempleInteractionUserPresenceResponseLayer();
'@ |
Set-Content `
"$root/TempleInteractionUserPresenceResponseLayer.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionUserPresenceResponseLayer

}

from "../TempleInteractionUserPresenceResponseLayer";



describe(

"MCK-UI-INTERACTION-005.4 User Presence Response",

()=>{


it(

"responds to focused user",

()=>{


const result =

templeInteractionUserPresenceResponseLayer.evaluate(

"temple",

"FOCUSED"

);



expect(

result.response

)

.toBe(

"Maintain focus"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleUserPresenceResponse.test.ts"