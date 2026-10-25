export type FounderIntentType =

    | "OBSERVE"

    | "GUIDE"

    | "ACTIVATE"

    | "PROTECT";



export interface FounderIntentContract {


    id:

        string;



    source:

        string;



    type:

        FounderIntentType;



    message:

        string;



    timestamp:

        number;



    enabled:

        boolean;

}