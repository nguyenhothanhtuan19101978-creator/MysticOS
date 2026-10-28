$root="src/ui/temple/interaction/governance-runtime"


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
export type TempleGovernanceRuntimeState =

    | "REQUEST"
    | "VALIDATING"
    | "HUMAN_APPROVED"
    | "SAFETY_APPROVED"
    | "GOVERNED"
    | "EXECUTABLE";



export interface TempleHumanAIGovernanceRuntimeDecision {


    requestId:string;


    surfaceId:string;


    state:

    TempleGovernanceRuntimeState;


    message:string;


    timestamp:number;


}
'@ |
Set-Content `
"$root/TempleHumanAIGovernanceRuntimeContract.ts"







@'
import type {

TempleHumanAIGovernanceRuntimeDecision

}

from "./TempleHumanAIGovernanceRuntimeContract";



class TempleInteractionUnifiedHumanAIGovernanceRuntime {



evaluate(

requestId:string,

surfaceId:string,

humanApproved:boolean,

safetyApproved:boolean

):

TempleHumanAIGovernanceRuntimeDecision {



if(!humanApproved){

return {


requestId,


surfaceId,


state:"REQUEST",


message:

"Waiting for human decision",


timestamp:

Date.now()


};

}



if(!safetyApproved){

return {


requestId,


surfaceId,


state:"HUMAN_APPROVED",


message:

"Safety validation required",


timestamp:

Date.now()


};



}



return {


requestId,


surfaceId,


state:"EXECUTABLE",


message:

"Governed interaction approved",


timestamp:

Date.now()


};



}



}



export const

templeInteractionUnifiedHumanAIGovernanceRuntime

=

new TempleInteractionUnifiedHumanAIGovernanceRuntime();
'@ |
Set-Content `
"$root/TempleInteractionUnifiedHumanAIGovernanceRuntime.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionUnifiedHumanAIGovernanceRuntime

}

from "../TempleInteractionUnifiedHumanAIGovernanceRuntime";



describe(

"MCK-UI-INTERACTION-005.9 Human AI Governance Runtime",

()=>{


it(

"allows governed execution",

()=>{


const result =

templeInteractionUnifiedHumanAIGovernanceRuntime.evaluate(

"req-001",

"temple",

true,

true

);



expect(

result.state

)

.toBe(

"EXECUTABLE"

);



});





it(

"waits human decision",

()=>{


const result =

templeInteractionUnifiedHumanAIGovernanceRuntime.evaluate(

"req-002",

"temple",

false,

false

);



expect(

result.state

)

.toBe(

"REQUEST"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleHumanAIGovernanceRuntime.test.ts"