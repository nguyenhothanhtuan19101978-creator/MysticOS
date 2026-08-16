$root="src/ui/temple/interaction/feedback-loop"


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

    | "RECEIVED"
    | "PROCESSING"
    | "RESPONDED"
    | "FAILED";



export interface TempleInteractionFeedback {


    surfaceId:string;


    state:

    TempleFeedbackState;


    message:string;


    timestamp:number;


}
'@ |
Set-Content `
"$root/TempleInteractionFeedbackLoopContract.ts"








@'
import type {

TempleInteractionFeedback

}

from "./TempleInteractionFeedbackLoopContract";



class TempleInteractionRealUserFeedbackLoop {



private history:

TempleInteractionFeedback[]

=

[];





receive(

surfaceId:string,

message:string

){


const feedback:TempleInteractionFeedback = {


surfaceId,


state:"RECEIVED",


message,


timestamp:

Date.now()


};



this.history.push(feedback);


return feedback;


}






respond(

surfaceId:string,

message:string

){


const feedback:TempleInteractionFeedback = {


surfaceId,


state:"RESPONDED",


message,


timestamp:

Date.now()


};



this.history.push(feedback);


return feedback;


}





latest(

surfaceId:string

){


return this.history

.filter(

item=>

item.surfaceId===surfaceId

)

.pop();


}



}



export const

templeInteractionRealUserFeedbackLoop

=

new TempleInteractionRealUserFeedbackLoop();
'@ |
Set-Content `
"$root/TempleInteractionRealUserFeedbackLoop.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionRealUserFeedbackLoop

}

from "../TempleInteractionRealUserFeedbackLoop";



describe(

"MCK-UI-INTERACTION-005.3 Feedback Loop",

()=>{


it(

"creates user feedback response",

()=>{


templeInteractionRealUserFeedbackLoop.receive(

"temple",

"OPEN"

);



const result =

templeInteractionRealUserFeedbackLoop.respond(

"temple",

"TEMPLE OPENED"

);



expect(

result.state

)

.toBe(

"RESPONDED"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionFeedbackLoop.test.ts"