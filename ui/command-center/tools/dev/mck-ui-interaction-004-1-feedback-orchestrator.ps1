$root="src/ui/temple/interaction/feedback"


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
export type TempleFeedbackState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleVisualFeedbackIntent {


    surfaceId:string;


    state:TempleFeedbackState;


    intensity:number;


    reason:string;


}
'@ |
Set-Content `
"$root/TempleInteractionFeedbackContract.ts"







@'
import type {

TempleVisualFeedbackIntent,

TempleFeedbackState

}

from "./TempleInteractionFeedbackContract";



class TempleInteractionFeedbackOrchestrator {



create(

surfaceId:string,

state:TempleFeedbackState,

reason:string

):

TempleVisualFeedbackIntent {



const intensity =

state === "ACTIVE"

? 1

:

state === "FOCUS"

? 0.6

:

state === "SELECTED"

? 0.85

:

0.2;



return {


surfaceId,


state,


intensity,


reason


};



}



}



export const templeInteractionFeedbackOrchestrator =

new TempleInteractionFeedbackOrchestrator();
'@ |
Set-Content `
"$root/TempleInteractionFeedbackOrchestrator.ts"







@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionFeedbackOrchestrator

}

from "../TempleInteractionFeedbackOrchestrator";



describe(

"MCK-UI-INTERACTION-004.1 Feedback Orchestrator",

()=>{


it(

"creates active feedback intent",

()=>{


const result =

templeInteractionFeedbackOrchestrator.create(

"temple-main",

"ACTIVE",

"OPEN command"

);



expect(

result.intensity

)

.toBe(

1

);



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
"$root/tests/TempleInteractionFeedbackOrchestrator.test.ts"