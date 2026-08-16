$root="src/ui/temple/interaction/intelligence"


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
import type {

TempleCommandType

}

from "../router/TempleInteractionCommandRouterContract";



import type {

TempleInteractionState

}

from "../state-machine/TempleInteractionStateMachineContract";



export interface TempleInteractionDecision {


    command:

    TempleCommandType;


    previousState:

    TempleInteractionState;


    nextState:

    TempleInteractionState;


    reason:string;


}
'@ |
Set-Content `
"$root/TempleInteractionIntelligenceCoordinatorContract.ts"






@'
import type {

TempleInteractionDecision

}

from "./TempleInteractionIntelligenceCoordinatorContract";



import type {

TempleCommandType

}

from "../router/TempleInteractionCommandRouterContract";



import type {

TempleInteractionState

}

from "../state-machine/TempleInteractionStateMachineContract";





class TempleInteractionIntelligenceCoordinator {



coordinate(

command:TempleCommandType,

currentState:TempleInteractionState

):

TempleInteractionDecision {



let nextState=currentState;



switch(command){


case "OPEN":

nextState="ACTIVE";

break;



case "SELECT":

nextState="SELECTED";

break;



case "FOCUS":

nextState="FOCUS";

break;



case "RESET":

nextState="IDLE";

break;


}



return {


command,


previousState:

currentState,


nextState,


reason:

"MCK interaction coordination"


};



}



}



export const templeInteractionIntelligenceCoordinator =

new TempleInteractionIntelligenceCoordinator();
'@ |
Set-Content `
"$root/TempleInteractionIntelligenceCoordinator.ts"








@'
import {

describe,

expect,

it

}

from "vitest";



import {

templeInteractionIntelligenceCoordinator

}

from "../TempleInteractionIntelligenceCoordinator";



describe(

"MCK-UI-INTERACTION-004.0 Intelligence Coordinator",

()=>{


it(

"coordinates open command",

()=>{


const result =

templeInteractionIntelligenceCoordinator.coordinate(

"OPEN",

"FOCUS"

);



expect(

result.nextState

)

.toBe(

"ACTIVE"

);



});


});
'@ |
Set-Content `
"$root/tests/TempleInteractionIntelligenceCoordinator.test.ts"