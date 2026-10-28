import type {

    FounderIntentContract

}
from "../intent/FounderIntentContract";



export interface TempleIntentSignal {


    source:

        string;



    intentType:

        string;



    message:

        string;

}



export function bridgeFounderIntentToTemple(

    intent: FounderIntentContract

): TempleIntentSignal {


    return {


        source:

            intent.source,



        intentType:

            intent.type,



        message:

            intent.message

    };

}