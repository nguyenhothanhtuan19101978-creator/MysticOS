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
