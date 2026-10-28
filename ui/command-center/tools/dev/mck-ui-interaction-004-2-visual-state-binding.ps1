$root="src/ui/temple/interaction/visual-binding"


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
export type TempleShellVisualState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "ALERT";



export type TempleInteractionVisualState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleVisualBinding {


    interactionState:
    TempleInteractionVisualState;


    shellState:
    TempleShellVisualState;


}
'@ |
Set-Content `
"$root/TempleInteractionVisualStateBindingContract.ts"






@'
import type {

TempleInteractionVisualState,

TempleShellVisualState,

TempleVisualBinding

}

from "./TempleInteractionVisualStateBindingContract";



class TempleInteractionVisualStateBinding {



bind(

state:
TempleInteractionVisualState

):

TempleVisualBinding {



let shellState:
TempleShellVisualState =
"IDLE";



switch(state){


case "FOCUS":

shellState="FOCUS";

break;



case "ACTIVE":

shellState="ACTIVE";

break;



case "SELECTED":

shellState="ACTIVE";

break;



case "IDLE":

default:

shellState="IDLE";

break;


}



return {


interactionState:

state,


shellState


};



}



}



export const templeInteractionVisualStateBinding =

new TempleInteractionVisualStateBinding();
'@ |
Set-Content `
"$root/TempleInteractionVisualStateBinding.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionVisualStateBinding

}

from "../TempleInteractionVisualStateBinding";



describe(

"MCK-UI-INTERACTION-004.2 Visual State Binding",

()=>{


it(

"maps active interaction to temple shell active",

()=>{


const result =

templeInteractionVisualStateBinding.bind(

"ACTIVE"

);



expect(

result.shellState

)

.toBe(

"ACTIVE"

);



});





it(

"maps selected interaction to active shell",

()=>{


const result =

templeInteractionVisualStateBinding.bind(

"SELECTED"

);



expect(

result.shellState

)

.toBe(

"ACTIVE"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionVisualStateBinding.test.ts"