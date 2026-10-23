// src/core/observability/IntelligenceMetrics.ts


import {
    intelligenceLoop
} from "../intelligence";





export interface IntelligenceMetricsSnapshot {


    active:boolean;


    processedEvents:number;


    decisions:number;


    actions:number;


    lastUpdate:number;


    timestamp:number;


}





export class IntelligenceMetrics {



    getSnapshot():

    IntelligenceMetricsSnapshot {



        const state =

            intelligenceLoop.getState();





        return {


            active:

                state.active,



            processedEvents:

                state.processedEvents,



            decisions:

                state.decisions,



            actions:

                state.actions,



            lastUpdate:

                state.lastUpdate,



            timestamp:

                Date.now()


        };


    }



}