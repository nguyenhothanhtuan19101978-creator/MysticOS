export type FounderIntentType =

    | "OBSERVE"

    | "FOCUS"

    | "ENGAGE";



export interface FounderIntentContract {


    intent:

        FounderIntentType;



    timestamp:

        number;



    source:

        "TEMPLE";



}