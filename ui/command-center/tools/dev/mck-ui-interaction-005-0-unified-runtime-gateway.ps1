$root="src/ui/temple/interaction/unified-gateway"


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
export type TempleGatewayResult =

    | "APPROVED"
    | "BLOCKED";



export interface TempleInteractionGatewayRequest {


    surfaceId:string;


    intent:string;


}



export interface TempleInteractionGatewayResponse {


    surfaceId:string;


    result:

    TempleGatewayResult;


    intent:string;


    timestamp:number;


}
'@ |
Set-Content `
"$root/TempleInteractionUnifiedRuntimeGatewayContract.ts"







@'
import type {

TempleInteractionGatewayRequest,

TempleInteractionGatewayResponse

}

from "./TempleInteractionUnifiedRuntimeGatewayContract";



class TempleInteractionUnifiedRuntimeGateway {



process(

request:

TempleInteractionGatewayRequest

):

TempleInteractionGatewayResponse {



const blocked =

request.surfaceId === "unknown";



return {


surfaceId:

request.surfaceId,


intent:

request.intent,


result:

blocked

? "BLOCKED"

: "APPROVED",


timestamp:

Date.now()


};



}



}



export const

templeInteractionUnifiedRuntimeGateway

=

new TempleInteractionUnifiedRuntimeGateway();
'@ |
Set-Content `
"$root/TempleInteractionUnifiedRuntimeGateway.ts"









@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionUnifiedRuntimeGateway

}

from "../TempleInteractionUnifiedRuntimeGateway";



describe(

"MCK-UI-INTERACTION-005.0 Unified Runtime Gateway",

()=>{


it(

"approves temple interaction",

()=>{


const result =

templeInteractionUnifiedRuntimeGateway.process({

surfaceId:

"temple",


intent:

"OPEN"


});



expect(

result.result

)

.toBe(

"APPROVED"

);



});





it(

"blocks unknown surface",

()=>{


const result =

templeInteractionUnifiedRuntimeGateway.process({

surfaceId:

"unknown",


intent:

"OPEN"


});



expect(

result.result

)

.toBe(

"BLOCKED"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionUnifiedRuntimeGateway.test.ts"