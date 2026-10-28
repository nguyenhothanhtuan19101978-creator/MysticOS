$root="src/ui/temple/interaction/command-center"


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
export type TempleInteractionCommand =

    | "OPEN"
    | "FOCUS"
    | "SELECT";



export interface TempleInteractionCommandRequest {

    surfaceId:string;

    command:TempleInteractionCommand;

}



export interface TempleInteractionCommandResult {

    surfaceId:string;

    state:string;

    accepted:boolean;

}
'@ |
Set-Content `
"$root/TempleInteractionCommandCenterContract.ts"





@'
import type {

TempleInteractionCommandRequest,

TempleInteractionCommandResult

}

from "./TempleInteractionCommandCenterContract";



import {

templeInteractionIntelligenceGateway

}

from "../gateway/TempleInteractionIntelligenceGateway";



class TempleInteractionCommandCenter {



execute(

request:TempleInteractionCommandRequest

):

TempleInteractionCommandResult {



const result =

templeInteractionIntelligenceGateway.execute({

surfaceId:

request.surfaceId,

command:

request.command

});



return {

surfaceId:

result.surfaceId,


state:

result.state,


accepted:

result.memoryStored

};



}



}



export const templeInteractionCommandCenter =

new TempleInteractionCommandCenter();
'@ |
Set-Content `
"$root/TempleInteractionCommandCenter.ts"






@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionCommandCenter

}

from "../TempleInteractionCommandCenter";



describe(

"MCK-UI-INTERACTION-002.7 Command Center",

()=>{


it(

"routes interaction command",

()=>{


const result =

templeInteractionCommandCenter.execute({

surfaceId:

"temple-main",

command:

"OPEN"

});



expect(

result.accepted

)

.toBe(true);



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
"$root/tests/TempleInteractionCommandCenter.test.ts"



Write-Host "

MCK-UI-INTERACTION-002.7 generated successfully

"