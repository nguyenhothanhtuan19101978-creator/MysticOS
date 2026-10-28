import type {

    ProtectionModeState

}
from "../contracts/ProtectionModeContract";



export function activateProtectionMode(

    state: ProtectionModeState

): ProtectionModeState {


    switch(state){


        case "NORMAL":

            return "ARMING";



        case "ARMING":

            return "PROTECTED";



        case "PROTECTED":

            return "RECOVERY";



        default:

            return "NORMAL";

    }

}