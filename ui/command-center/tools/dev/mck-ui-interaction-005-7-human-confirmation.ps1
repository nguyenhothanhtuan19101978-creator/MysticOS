$root="src/ui/temple/interaction/human-confirmation"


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
export type TempleHumanDecisionState =

    | "PENDING"
    | "CONFIRMED"
    | "REJECTED"
    | "EXPIRED";



export interface TempleHumanDecision {


    requestId:string;


    surfaceId:string;


    suggestion:string;


    state:

    TempleHumanDecisionState;


    timestamp:number;


}
'@ |
Set-Content `
"$root/TempleHumanDecisionConfirmationContract.ts"







@'
import type {

TempleHumanDecision

}

from "./TempleHumanDecisionConfirmationContract";



class TempleInteractionHumanDecisionConfirmationLayer {



private requests:

Map<string,TempleHumanDecision>

=

new Map();






create(

requestId:string,

surfaceId:string,

suggestion:string

){


const request:TempleHumanDecision = {


requestId,


surfaceId,


suggestion,


state:"PENDING",


timestamp:

Date.now()


};



this.requests.set(

requestId,

request

);



return request;


}







confirm(

requestId:string

){


const request =

this.requests.get(requestId);



if(!request){

return undefined;

}



const result={


...request,


state:"CONFIRMED" as const,


timestamp:

Date.now()


};



this.requests.set(

requestId,

result

);



return result;


}







reject(

requestId:string

){


const request =

this.requests.get(requestId);



if(!request){

return undefined;

}



const result={


...request,


state:"REJECTED" as const,


timestamp:

Date.now()


};



this.requests.set(

requestId,

result

);



return result;


}



}



export const

templeInteractionHumanDecisionConfirmationLayer

=

new TempleInteractionHumanDecisionConfirmationLayer();
'@ |
Set-Content `
"$root/TempleInteractionHumanDecisionConfirmationLayer.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionHumanDecisionConfirmationLayer

}

from "../TempleInteractionHumanDecisionConfirmationLayer";



describe(

"MCK-UI-INTERACTION-005.7 Human Decision Confirmation",

()=>{


it(

"confirms user decision",

()=>{


templeInteractionHumanDecisionConfirmationLayer.create(

"req-001",

"temple",

"CONTINUE_TASK"

);



const result =

templeInteractionHumanDecisionConfirmationLayer.confirm(

"req-001"

);



expect(

result?.state

)

.toBe(

"CONFIRMED"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleHumanDecisionConfirmation.test.ts"