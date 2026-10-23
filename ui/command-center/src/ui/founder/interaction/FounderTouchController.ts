import type {

    FounderInteractionState

}
from "./FounderTouchActivation";



export function activateFounderTouch(

    state: FounderInteractionState

): FounderInteractionState {


    switch(state){


        case "IDLE":

            return "TOUCHING";



        case "TOUCHING":

            return "ACTIVATED";



        default:

            return "IDLE";

    }

}