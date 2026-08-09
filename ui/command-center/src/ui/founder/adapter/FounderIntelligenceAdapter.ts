import type {

    FounderIntelligenceContract

}
from "../intelligence/FounderIntelligenceContract";



export interface FounderAwarenessSignal {


    source:

        string;



    mode:

        string;



    awareness:

        number;

}



export function createFounderAwarenessSignal(

    intelligence:

        FounderIntelligenceContract

): FounderAwarenessSignal {


    return {


        source:

            intelligence.source,



        mode:

            intelligence.mode,



        awareness:

            intelligence.awarenessLevel

    };

}