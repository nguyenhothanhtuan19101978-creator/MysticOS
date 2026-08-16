$root="src/ui/temple/interaction/gateway"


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
export interface TempleInteractionGatewayRequest {

    surfaceId:string;

    command:string;

}



export interface TempleInteractionGatewayResponse {

    surfaceId:string;

    state:string;

    memoryStored:boolean;

}
'@ |
Set-Content `
"$root/TempleInteractionGatewayContract.ts"





@'
import type {

TempleInteractionGatewayRequest,

TempleInteractionGatewayResponse

}

from "./TempleInteractionGatewayContract";



import {

templeUserCommandBindingLayer

}

from "../binding/TempleUserCommandBindingLayer";



import {

templeInteractionMemoryLayer

}

from "../memory/TempleInteractionMemoryLayer";



import {

templeAdaptiveResponseLayer

}

from "../adaptive/TempleAdaptiveResponseLayer";




class TempleInteractionIntelligenceGateway {



execute(

request:TempleInteractionGatewayRequest

):

TempleInteractionGatewayResponse {



const binding =

templeUserCommandBindingLayer.resolve(

request.command

);



const response =

templeAdaptiveResponseLayer.evaluate(

request.surfaceId,

request.command

);



templeInteractionMemoryLayer.record({

surfaceId:

request.surfaceId,


action:

request.command === "OPEN"

? "OPEN"

:

request.command === "FOCUS"

? "FOCUS"

:

"SELECT",


timestamp:

Date.now()

});




return {

surfaceId:

binding?.target ?? request.surfaceId,


state:

response.response,


memoryStored:

true

};


}



}



export const templeInteractionIntelligenceGateway =

new TempleInteractionIntelligenceGateway();
'@ |
Set-Content `
"$root/TempleInteractionIntelligenceGateway.ts"






@'
import {

describe,

expect,

it

}

from "vitest";



import {

templeInteractionIntelligenceGateway

}

from "../TempleInteractionIntelligenceGateway";



describe(

"MCK-UI-INTERACTION-002.0 Gateway",

()=>{


it(

"executes temple interaction flow",

()=>{


const result =

templeInteractionIntelligenceGateway.execute({

surfaceId:

"temple-main",

command:

"OPEN"

});



expect(

result.state

)

.toBe(

"ACTIVE"

);



expect(

result.memoryStored

)

.toBe(true);



});


});
'@ |
Set-Content `
"$root/tests/TempleInteractionIntelligenceGateway.test.ts"





Write-Host "

MCK-UI-INTERACTION-002.0 generated successfully

"