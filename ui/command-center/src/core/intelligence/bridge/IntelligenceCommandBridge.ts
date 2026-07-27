// src/core/intelligence/bridge/IntelligenceCommandBridge.ts


import {

    intelligenceEngine

} from "../IntelligenceEngine";



import {

    InsightMemory

} from "../memory/InsightMemory";



import {

    IntelligenceFeedbackLoop

} from "../adaptive/IntelligenceFeedbackLoop";



import type {

    IntelligenceStatus

} from "./IntelligenceStatus";







export class IntelligenceCommandBridge {



    private memory:
        InsightMemory;



    private feedback:
        IntelligenceFeedbackLoop;







    constructor(){


        this.memory =
            new InsightMemory();


        this.feedback =
            new IntelligenceFeedbackLoop();


    }








    status():

    IntelligenceStatus {



        return {


            online:true,



            insights:
                this.memory.count(),



            learningSignals:
                0,



            adaptiveResponses:
                this.feedback.latest()
                    .length,



            lastUpdate:
                Date.now(),



            state:
                "learning"


        };


    }








    latestInsights(

        count:number = 10

    ){


        return this.memory.latest(
            count
        );


    }








    engine(){


        return intelligenceEngine;


    }


}