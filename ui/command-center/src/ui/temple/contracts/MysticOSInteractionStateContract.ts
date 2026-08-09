import type {
    FounderIntentType
}
from "./FounderIntentContract";


import type {
    MysticOSState
}
from "./MysticOSStateContract";



export interface MysticOSInteractionState {


    intent:

        FounderIntentType;



    mysticState:

        MysticOSState;



    active:

        boolean;



    timestamp:

        number;

}