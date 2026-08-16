$root="src/ui/founder/interaction/intent"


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
export type FounderIntentCommand =

    | "OPEN_FOUNDER"
    | "FOCUS_FOUNDER"
    | "SELECT_FOUNDER";



export interface FounderIntentRequest {

    founderId:string;

    command:FounderIntentCommand;

}
'@ |
Set-Content `
"$root/FounderIntentContract.ts"





@'
import type {

FounderIntentRequest

}

from "./FounderIntentContract";



import {

templeInteractionIntelligenceGateway

}

from "../../../temple/interaction/gateway/TempleInteractionIntelligenceGateway";




class FounderIntentInteractionLayer {



execute(

request:FounderIntentRequest

){



const command =

request.command === "OPEN_FOUNDER"

? "OPEN"

:

request.command === "FOCUS_FOUNDER"

? "FOCUS"

:

"SELECT";





return (

templeInteractionIntelligenceGateway.execute({

surfaceId:

request.founderId,

command

})

);



}



}



export const founderIntentInteractionLayer =

new FounderIntentInteractionLayer();
'@ |
Set-Content `
"$root/FounderIntentInteractionLayer.ts"






@'
import {

describe,

expect,

it

}

from "vitest";



import {

founderIntentInteractionLayer

}

from "../FounderIntentInteractionLayer";



describe(

"MCK-UI-INTERACTION-002.1 Founder Intent",

()=>{


it(

"activates founder interaction",

()=>{


const result =

founderIntentInteractionLayer.execute({

founderId:

"founder-main",

command:

"OPEN_FOUNDER"

});



expect(

result.state

)

.toBe(

"ACTIVE"

);



});


});
'@ |
Set-Content `
"$root/tests/FounderIntentInteractionLayer.test.ts"





Write-Host "

MCK-UI-INTERACTION-002.1 generated successfully

"