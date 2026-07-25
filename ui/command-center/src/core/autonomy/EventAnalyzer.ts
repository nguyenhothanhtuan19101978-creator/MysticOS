// src/core/autonomy/EventAnalyzer.ts


import type {

    RuntimeEvent

}

from "../events";




export interface EventAnalysis {


    important:boolean;


    category:string;


    reason:string;


}





export class EventAnalyzer {



    analyze(

        event:RuntimeEvent

    ):EventAnalysis {



        const important =

        event.type === "ERROR"

        ||

        event.type === "SYSTEM";




        return {


            important,


            category:

            event.type,



            reason:

            `Analyzed event from ${event.source}`



        };


    }



}





export const eventAnalyzer =

new EventAnalyzer();