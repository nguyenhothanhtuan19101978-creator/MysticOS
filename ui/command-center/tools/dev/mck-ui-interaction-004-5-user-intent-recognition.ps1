$root="src/ui/temple/interaction/intent"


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
export type TempleUserIntent =

    | "CLICK"
    | "FOCUS"
    | "OPEN"
    | "SELECT"
    | "NAVIGATE"
    | "RESET"
    | "UNKNOWN";



export interface TempleInteractionIntent {


    intent:
    TempleUserIntent;


    source:
    string;


    confidence:
    number;


}
'@ |
Set-Content `
"$root/TempleUserIntentRecognitionContract.ts"








@'
import type {

TempleInteractionIntent,

TempleUserIntent

}

from "./TempleUserIntentRecognitionContract";



export interface TempleRawInteraction {


    event:
    string;


    target:
    string;


}







class TempleUserIntentRecognition {



recognize(

event:TempleRawInteraction

):

TempleInteractionIntent {



const intent =

this.resolveIntent(

event.event

);



return {


intent,


source:

event.target,


confidence:

intent === "UNKNOWN"

? 0.2

: 1


};



}






private resolveIntent(

event:string

):

TempleUserIntent {



switch(event){


case "click":

return "CLICK";


case "focus":

return "FOCUS";


case "open":

return "OPEN";


case "select":

return "SELECT";


case "navigate":

return "NAVIGATE";


case "reset":

return "RESET";


default:

return "UNKNOWN";


}



}



}



export const

templeUserIntentRecognition

=

new TempleUserIntentRecognition();
'@ |
Set-Content `
"$root/TempleUserIntentRecognition.ts"









@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeUserIntentRecognition

}

from "../TempleUserIntentRecognition";



describe(

"MCK-UI-INTERACTION-004.5 User Intent Recognition",

()=>{


it(

"recognizes open intent",

()=>{


const result =

templeUserIntentRecognition.recognize({

event:"open",

target:"temple-main"

});



expect(

result.intent

)

.toBe(

"OPEN"

);



expect(

result.confidence

)

.toBe(

1

);



});



});
'@ |
Set-Content `
"$root/tests/TempleUserIntentRecognition.test.ts"