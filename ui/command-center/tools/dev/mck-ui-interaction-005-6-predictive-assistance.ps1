$root="src/ui/temple/interaction/predictive-assistance"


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
export type TempleAssistanceSuggestion =

    | "OPEN_RELATED_SURFACE"
    | "CONTINUE_TASK"
    | "RESTORE_CONTEXT"
    | "WAIT_FOR_INPUT";



export interface TemplePredictiveAssistance {


    surfaceId:string;


    suggestion:

    TempleAssistanceSuggestion;


    confidence:number;


    timestamp:number;


}
'@ |
Set-Content `
"$root/TemplePredictiveAssistanceContract.ts"







@'
import type {

TemplePredictiveAssistance

}

from "./TemplePredictiveAssistanceContract";



class TempleInteractionPredictiveAssistanceLayer {



suggest(

surfaceId:string,

contextAvailable:boolean,

previousIntent?:string

):

TemplePredictiveAssistance {



let suggestion:

TemplePredictiveAssistance["suggestion"];



let confidence:number;



if(contextAvailable && previousIntent){

suggestion="CONTINUE_TASK";

confidence=0.85;

}

else if(contextAvailable){

suggestion="RESTORE_CONTEXT";

confidence=0.7;

}

else {

suggestion="WAIT_FOR_INPUT";

confidence=0.5;

}



return {


surfaceId,


suggestion,


confidence,


timestamp:

Date.now()


};



}



}



export const

templeInteractionPredictiveAssistanceLayer

=

new TempleInteractionPredictiveAssistanceLayer();
'@ |
Set-Content `
"$root/TempleInteractionPredictiveAssistanceLayer.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionPredictiveAssistanceLayer

}

from "../TempleInteractionPredictiveAssistanceLayer";



describe(

"MCK-UI-INTERACTION-005.6 Predictive Assistance",

()=>{


it(

"suggests continuation",

()=>{


const result =

templeInteractionPredictiveAssistanceLayer.suggest(

"temple",

true,

"OPEN"

);



expect(

result.suggestion

)

.toBe(

"CONTINUE_TASK"

);



});



});
'@ |
Set-Content `
"$root/tests/TemplePredictiveAssistance.test.ts"