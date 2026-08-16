$root="src/ui/temple/interaction/safety-boundary"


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
export type TempleSafetyDecision =

    | "REQUESTED"
    | "CHECKING"
    | "APPROVED"
    | "BLOCKED";



export interface TempleInteractionSafetyBoundary {


    requestId:string;


    surfaceId:string;


    decision:

    TempleSafetyDecision;


    reason:string;


    timestamp:number;


}
'@ |
Set-Content `
"$root/TempleInteractionSafetyBoundaryContract.ts"







@'
import type {

TempleInteractionSafetyBoundary

}

from "./TempleInteractionSafetyBoundaryContract";



class TempleInteractionAutonomousSafetyBoundaryLayer {



evaluate(

requestId:string,

surfaceId:string,

humanApproved:boolean

):

TempleInteractionSafetyBoundary {



if(!humanApproved){


return {


requestId,


surfaceId,


decision:"BLOCKED",


reason:

"Human approval required",


timestamp:

Date.now()


};



}





if(surfaceId==="unknown"){


return {


requestId,


surfaceId,


decision:"BLOCKED",


reason:

"Unknown surface blocked",


timestamp:

Date.now()


};



}



return {


requestId,


surfaceId,


decision:"APPROVED",


reason:

"Safety boundary passed",


timestamp:

Date.now()


};



}



}



export const

templeInteractionAutonomousSafetyBoundaryLayer

=

new TempleInteractionAutonomousSafetyBoundaryLayer();
'@ |
Set-Content `
"$root/TempleInteractionAutonomousSafetyBoundaryLayer.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionAutonomousSafetyBoundaryLayer

}

from "../TempleInteractionAutonomousSafetyBoundaryLayer";



describe(

"MCK-UI-INTERACTION-005.8 Safety Boundary",

()=>{


it(

"approves confirmed interaction",

()=>{


const result =

templeInteractionAutonomousSafetyBoundaryLayer.evaluate(

"req-001",

"temple",

true

);



expect(

result.decision

)

.toBe(

"APPROVED"

);



});





it(

"blocks unapproved action",

()=>{


const result =

templeInteractionAutonomousSafetyBoundaryLayer.evaluate(

"req-002",

"temple",

false

);



expect(

result.decision

)

.toBe(

"BLOCKED"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionSafetyBoundary.test.ts"