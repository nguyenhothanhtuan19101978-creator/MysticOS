$root="src/ui/temple/interaction/state-machine"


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
export type TempleInteractionState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export type TempleInteractionEvent =

    | "ENTER"
    | "LEAVE"
    | "OPEN"
    | "SELECT";



export interface TempleStateTransition {

    previous:
    TempleInteractionState;


    event:
    TempleInteractionEvent;


    current:
    TempleInteractionState;

}
'@ |
Set-Content `
"$root/TempleInteractionStateMachineContract.ts"





@'
import type {

TempleInteractionState,

TempleInteractionEvent,

TempleStateTransition

}

from "./TempleInteractionStateMachineContract";




class TempleInteractionStateMachine {



private state:
TempleInteractionState =
"IDLE";




transition(

event:
TempleInteractionEvent

):

TempleStateTransition {



const previous =
this.state;



switch(event){


case "ENTER":

this.state="FOCUS";

break;



case "OPEN":

this.state="ACTIVE";

break;



case "SELECT":

this.state="SELECTED";

break;



case "LEAVE":

this.state="IDLE";

break;



}



return {

previous,

event,

current:

this.state

};



}





getState(){

return this.state;

}



reset(){

this.state="IDLE";

}



}



export const templeInteractionStateMachine =

new TempleInteractionStateMachine();
'@ |
Set-Content `
"$root/TempleInteractionStateMachine.ts"







@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionStateMachine

}

from "../TempleInteractionStateMachine";



describe(

"MCK-UI-INTERACTION-003.5 State Machine",

()=>{


it(

"moves temple from idle to active",

()=>{


templeInteractionStateMachine.reset();



templeInteractionStateMachine.transition(

"ENTER"

);



const result =

templeInteractionStateMachine.transition(

"OPEN"

);



expect(

result.current

)

.toBe(

"ACTIVE"

);



});




it(

"supports selection state",

()=>{


const result =

templeInteractionStateMachine.transition(

"SELECT"

);



expect(

result.current

)

.toBe(

"SELECTED"

);



});


});
'@ |
Set-Content `
"$root/tests/TempleInteractionStateMachine.test.ts"