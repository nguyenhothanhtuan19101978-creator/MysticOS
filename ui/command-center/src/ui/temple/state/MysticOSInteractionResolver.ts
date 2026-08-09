import type {
    MysticOSInteractionState
}
from "../contracts/MysticOSInteractionStateContract";



import type {
    FounderIntentType
}
from "../contracts/FounderIntentContract";


import type {
    MysticOSState
}
from "../contracts/MysticOSStateContract";



export function resolveMysticOSInteraction(

    intent: FounderIntentType,

    mysticState: MysticOSState

): MysticOSInteractionState {


    return {


        intent,


        mysticState,


        active:

            intent !== "OBSERVE",



        timestamp:

            Date.now()


    };


}