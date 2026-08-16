$root="src/ui/temple/interaction/visual"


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
export type TempleVisualFeedbackState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE";



export interface TempleVisualFeedback {

    surfaceId:string;

    state:TempleVisualFeedbackState;

    glow:boolean;

}
'@ |
Set-Content `
"$root/TempleVisualFeedbackContract.ts"





@'
import type {

TempleVisualFeedback

}

from "./TempleVisualFeedbackContract";



class TempleInteractionVisualFeedbackBinding {



bind(

surfaceId:string,

interactionState:string

):

TempleVisualFeedback {



switch(interactionState){


case "FOCUS":

return {

surfaceId,

state:"FOCUS",

glow:true

};



case "ACTIVE":

return {

surfaceId,

state:"ACTIVE",

glow:true

};



default:

return {

surfaceId,

state:"IDLE",

glow:false

};


}



}



}



export const templeInteractionVisualFeedbackBinding =

new TempleInteractionVisualFeedbackBinding();
'@ |
Set-Content `
"$root/TempleInteractionVisualFeedbackBinding.ts"






@'
import {

describe,

expect,

it

}

from "vitest";



import {

templeInteractionVisualFeedbackBinding

}

from "../TempleInteractionVisualFeedbackBinding";



describe(

"MCK-UI-INTERACTION-002.3 Visual Feedback Binding",

()=>{


it(

"binds active visual response",

()=>{


const result =

templeInteractionVisualFeedbackBinding.bind(

"temple-main",

"ACTIVE"

);



expect(

result.state

)

.toBe(

"ACTIVE"

);



expect(

result.glow

)

.toBe(true);



});


});
'@ |
Set-Content `
"$root/tests/TempleInteractionVisualFeedbackBinding.test.ts"




Write-Host "

MCK-UI-INTERACTION-002.3 generated successfully

"