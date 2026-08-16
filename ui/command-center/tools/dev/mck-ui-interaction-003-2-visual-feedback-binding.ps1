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
export type TempleVisualInteractionState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleVisualFeedback {

    state:
    TempleVisualInteractionState;

    glow:string;

    border:string;

    crest:string;

}
'@ |
Set-Content `
"$root/TempleVisualFeedbackBindingContract.ts"





@'
import type {

TempleVisualFeedback,

TempleVisualInteractionState

}

from "./TempleVisualFeedbackBindingContract";



class TempleVisualFeedbackBinding {



bind(

surfaceId:string,

state:string

):

TempleVisualFeedback {



const visualState:

TempleVisualInteractionState =

state === "ACTIVE"

?

"ACTIVE"

:

state === "FOCUS"

?

"FOCUS"

:

"IDLE";




const table = {


IDLE:{

glow:

"rgba(100,130,255,0.08)",

border:

"rgba(170,190,255,0.18)",

crest:

"rgba(255,220,145,0.42)"

},



FOCUS:{

glow:

"rgba(100,150,255,0.18)",

border:

"rgba(180,200,255,0.34)",

crest:

"rgba(255,225,150,0.68)"

},



ACTIVE:{

glow:

"rgba(100,140,255,0.28)",

border:

"rgba(220,210,255,0.48)",

crest:

"rgba(255,231,160,0.92)"

},



SELECTED:{

glow:

"rgba(255,220,120,0.35)",

border:

"rgba(255,230,160,0.60)",

crest:

"rgba(255,240,180,1)"

}



};



return {

state:

visualState,

...table[visualState]

};



}



}



export const templeInteractionVisualFeedbackBinding =

new TempleVisualFeedbackBinding();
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

"MCK-UI-INTERACTION-003.2 Visual Feedback Binding",

()=>{


it(

"maps active state to temple visual",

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

.toContain(

"rgba"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionVisualFeedbackBinding.test.ts"