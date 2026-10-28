$root="src/ui/temple/interaction/adaptive"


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
export type TempleAdaptiveResponse =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleAdaptiveResponseState {

    surfaceId:string;

    response:TempleAdaptiveResponse;

    reason:string;

}
'@ |
Set-Content `
"$root/TempleAdaptiveResponseContract.ts"





@'
import type {

TempleAdaptiveResponseState

}

from "./TempleAdaptiveResponseContract";



class TempleAdaptiveResponseLayer {



evaluate(

surfaceId:string,

action:string

):

TempleAdaptiveResponseState {



switch(action){


case "OPEN":

return {

surfaceId,

response:"ACTIVE",

reason:"surface opened"

};



case "FOCUS":

return {

surfaceId,

response:"FOCUS",

reason:"surface focused"

};



case "SELECT":

return {

surfaceId,

response:"SELECTED",

reason:"surface selected"

};



default:

return {

surfaceId,

response:"IDLE",

reason:"no interaction"

};


}



}



}



export const templeAdaptiveResponseLayer =

new TempleAdaptiveResponseLayer();
'@ |
Set-Content `
"$root/TempleAdaptiveResponseLayer.ts"





@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeAdaptiveResponseLayer

}

from "../TempleAdaptiveResponseLayer";



describe(

"MCK-UI-INTERACTION-001.9 Adaptive Response",

()=>{


it(

"creates active response",

()=>{


const result =

templeAdaptiveResponseLayer.evaluate(

"temple-main",

"OPEN"

);



expect(

result.response

)

.toBe(

"ACTIVE"

);


});


});
'@ |
Set-Content `
"$root/tests/TempleAdaptiveResponseLayer.test.ts"



Write-Host "

MCK-UI-INTERACTION-001.9 generated successfully

"