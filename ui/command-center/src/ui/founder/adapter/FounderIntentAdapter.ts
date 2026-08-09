import type {

    FounderIntentContract

}
from "../intent/FounderIntentContract";



export function createFounderIntent(

    message:string

): FounderIntentContract {


    return {


        id:

            crypto.randomUUID(),



        source:

            "FOUNDER_SPACE",



        type:

            "GUIDE",



        message,



        timestamp:

            Date.now(),



        enabled:

            true

    };

}