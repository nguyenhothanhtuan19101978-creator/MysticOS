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
export type TempleAdaptiveBehavior =

    | "FIRST_VISIT"
    | "RETURNING"
    | "FREQUENT"
    | "FOCUSED"
    | "RESET_REQUIRED";



export interface TempleAdaptiveDecision {


    surfaceId:string;


    behavior:

    TempleAdaptiveBehavior;


    confidence:number;


}
'@ |
Set-Content `
"$root/TempleAdaptiveBehaviorContract.ts"








@'
import type {

TempleAdaptiveDecision

}

from "./TempleAdaptiveBehaviorContract";



class TempleInteractionAdaptiveBehavior {



evaluate(

surfaceId:string,

historyCount:number

):

TempleAdaptiveDecision {



let behavior:

TempleAdaptiveDecision["behavior"];



let confidence:number;



if(historyCount===0){


behavior="FIRST_VISIT";

confidence=0.5;


}

else if(historyCount>=5){


behavior="FREQUENT";

confidence=0.9;


}

else {


behavior="RETURNING";

confidence=0.7;


}



return {


surfaceId,


behavior,


confidence


};



}



}



export const

templeInteractionAdaptiveBehavior

=

new TempleInteractionAdaptiveBehavior();
'@ |
Set-Content `
"$root/TempleInteractionAdaptiveBehavior.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionAdaptiveBehavior

}

from "../TempleInteractionAdaptiveBehavior";



describe(

"MCK-UI-INTERACTION-004.7 Adaptive Behavior",

()=>{


it(

"detects frequent interaction",

()=>{


const result =

templeInteractionAdaptiveBehavior.evaluate(

"temple-main",

6

);



expect(

result.behavior

)

.toBe(

"FREQUENT"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionAdaptiveBehavior.test.ts"