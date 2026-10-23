import type {

    FounderLockState

}
from "../contracts/FounderLockContract";



export function activateFounderLock(

    state: FounderLockState

): FounderLockState {


    switch(state){


        case "LOCKED":

            return "VERIFYING";



        case "VERIFYING":

            return "VERIFIED";



        case "VERIFIED":

            return "OPEN";



        default:

            return "OPEN";

    }

}